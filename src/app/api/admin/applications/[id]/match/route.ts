import { NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { withRetry } from "@/lib/with-retry";
import { resend, FROM_EMAIL } from "@/lib/resend";
import { curriculumLabel } from "@/lib/curriculums";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { tutor_id } = (await request.json()) as { tutor_id?: string };

  if (!tutor_id) {
    return Response.json({ error: "Missing tutor_id" }, { status: 400 });
  }

  const { data: application, error: applicationError } = await supabaseAdmin
    .from("applications")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (applicationError) {
    return Response.json({ error: applicationError.message }, { status: 500 });
  }
  if (!application) {
    return Response.json({ error: "Application not found" }, { status: 404 });
  }
  if (application.status !== "pending") {
    return Response.json({ error: "Application is not pending" }, { status: 409 });
  }

  const { data: tutor, error: tutorError } = await supabaseAdmin
    .from("tutors")
    .select("id, name, email, hourly_rate_cents")
    .eq("id", tutor_id)
    .maybeSingle();

  if (tutorError) {
    return Response.json({ error: tutorError.message }, { status: 500 });
  }
  if (!tutor) {
    return Response.json({ error: "Tutor not found" }, { status: 404 });
  }

  const { data: updated, error: updateError } = await withRetry(() =>
    supabaseAdmin
      .from("applications")
      .update({
        status: "matched",
        matched_tutor_id: tutor_id,
        matched_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("status", "pending")
      .select()
      .maybeSingle()
  );

  if (updateError) {
    return Response.json({ error: updateError.message }, { status: 500 });
  }
  if (!updated) {
    return Response.json({ error: "Application is not pending" }, { status: 409 });
  }

  // Best-effort: the match itself has already succeeded, so an email hiccup
  // shouldn't turn into a 500 the admin has to retry.
  const emailResults = await Promise.allSettled([
    resend.emails.send({
      from: FROM_EMAIL,
      to: application.student_email,
      subject: `You've been matched with ${tutor.name}`,
      html: `
        <p>Hi ${application.student_name},</p>
        <p>Good news — we've matched you with <strong>${tutor.name}</strong> for
        ${curriculumLabel(application.curriculum)} ${application.subject}.</p>
        <p>${tutor.name} will reach out to you directly at this email address to
        arrange lesson times.</p>
        <p>— TutorHub</p>
      `,
    }),
    resend.emails.send({
      from: FROM_EMAIL,
      to: tutor.email,
      subject: `New student match: ${application.student_name}`,
      html: `
        <p>Hi ${tutor.name},</p>
        <p>You've been matched with a new student for
        ${curriculumLabel(application.curriculum)} ${application.subject}
        (age range ${application.age_range}).</p>
        <p><strong>Student:</strong> ${application.student_name} — ${application.student_email}</p>
        ${application.message ? `<p><strong>Notes from the student:</strong> ${application.message}</p>` : ""}
        <p>Please reach out to them directly to arrange lesson times, then log sessions
        on your TutorHub dashboard as they happen.</p>
        <p>— TutorHub</p>
      `,
    }),
  ]);

  emailResults.forEach((result, i) => {
    if (result.status === "rejected") {
      console.error(`Failed to send match email #${i}:`, result.reason);
    }
  });

  return Response.json({ application: updated });
}
