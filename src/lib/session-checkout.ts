import { stripe } from "@/lib/stripe";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { resend, FROM_EMAIL } from "@/lib/resend";

// Creates one Stripe Checkout Session covering the given completed lessons
// (all for the same student) and emails the student a payment link. Used
// both right after a tutor marks a session completed and by the "regenerate
// payment link" action for sessions whose Checkout Session expired (24h).
// Takes an array from day one — a recurring student accumulates multiple
// unpaid sessions, and "charge everything outstanding at once" only needs a
// different set of session_ids, not a rewrite of this function.
export async function createSessionCheckout(sessionIds: string[], origin: string) {
  if (sessionIds.length === 0) {
    return { error: "No sessions provided" as const };
  }

  const { data: sessions, error: sessionsError } = await supabaseAdmin
    .from("sessions")
    .select("*, tutors(name), applications(student_name, student_email)")
    .in("id", sessionIds);

  if (sessionsError) {
    return { error: sessionsError.message };
  }
  if (!sessions || sessions.length !== sessionIds.length) {
    return { error: "One or more sessions not found" as const };
  }
  if (sessions.some((s) => s.status !== "completed")) {
    return { error: "All sessions must be completed before charging" as const };
  }

  const studentEmails = new Set(
    sessions.map((s) => (s.applications as unknown as { student_email: string }).student_email)
  );
  if (studentEmails.size > 1) {
    return { error: "Sessions must all belong to the same student" as const };
  }

  const studentEmail = [...studentEmails][0];
  const studentName = (sessions[0].applications as unknown as { student_name: string })
    .student_name;

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: sessions.map((s) => {
      const tutorName = (s.tutors as unknown as { name: string }).name;
      const scheduledAt = new Date(s.scheduled_at).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      });
      return {
        price_data: {
          currency: "usd",
          product_data: {
            name: `Lesson with ${tutorName} (${scheduledAt}, ${s.duration_minutes} min)`,
          },
          unit_amount: Math.round((s.rate_cents * s.duration_minutes) / 60),
        },
        quantity: 1,
      };
    }),
    customer_email: studentEmail,
    success_url: `${origin}/session-payment-success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/session-payment-success?cancelled=1`,
    metadata: { session_ids: sessionIds.join(",") },
  });

  await supabaseAdmin
    .from("sessions")
    .update({ stripe_session_id: session.id, payment_status: "invoiced" })
    .in("id", sessionIds);

  try {
    await resend.emails.send({
      from: FROM_EMAIL,
      to: studentEmail,
      subject: "Payment due for your tutoring session",
      html: `
        <p>Hi ${studentName},</p>
        <p>Your recent tutoring session${sessions.length > 1 ? "s have" : " has"} been marked
        complete. Please pay using the link below:</p>
        <p><a href="${session.url}">${session.url}</a></p>
        <p>— TutorHub</p>
      `,
    });
  } catch (err) {
    console.error("Failed to send session payment email:", err);
  }

  return { url: session.url, checkoutSessionId: session.id };
}
