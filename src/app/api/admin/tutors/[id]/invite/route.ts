import { randomBytes } from "crypto";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { resend, FROM_EMAIL } from "@/lib/resend";

function generatePassword() {
  return randomBytes(9).toString("base64url");
}

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const { data: tutor, error: tutorError } = await supabaseAdmin
    .from("tutors")
    .select("id, name, email, auth_user_id")
    .eq("id", id)
    .maybeSingle();

  if (tutorError) {
    return Response.json({ error: tutorError.message }, { status: 500 });
  }
  if (!tutor) {
    return Response.json({ error: "Tutor not found" }, { status: 404 });
  }
  if (!tutor.email) {
    return Response.json(
      { error: "This tutor has no email on file — add one first" },
      { status: 400 }
    );
  }
  if (tutor.auth_user_id) {
    return Response.json({ error: "This tutor already has a login" }, { status: 409 });
  }

  const password = generatePassword();

  const { data: created, error: createError } = await supabaseAdmin.auth.admin.createUser({
    email: tutor.email,
    password,
    email_confirm: true,
  });

  if (createError || !created.user) {
    return Response.json(
      { error: createError?.message ?? "Couldn't create login" },
      { status: 500 }
    );
  }

  const { error: linkError } = await supabaseAdmin
    .from("tutors")
    .update({ auth_user_id: created.user.id })
    .eq("id", id);

  if (linkError) {
    return Response.json({ error: linkError.message }, { status: 500 });
  }

  const { error: emailError } = await resend.emails.send({
    from: FROM_EMAIL,
    to: tutor.email,
    subject: "Your TutorHub dashboard login",
    html: `
      <p>Hi ${tutor.name},</p>
      <p>You now have a tutor dashboard login for TutorHub, where you'll log your
      sessions with matched students.</p>
      <p><strong>Email:</strong> ${tutor.email}<br />
      <strong>Temporary password:</strong> ${password}</p>
      <p>We recommend changing this password after you log in.</p>
      <p>— TutorHub</p>
    `,
  });

  if (emailError) {
    console.error("Failed to send tutor invite email:", emailError);
    return Response.json(
      { warning: "Login created, but the invite email failed to send. Share the credentials manually." },
      { status: 201 }
    );
  }

  return Response.json({ ok: true }, { status: 201 });
}
