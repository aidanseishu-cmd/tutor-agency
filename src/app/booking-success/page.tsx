import Link from "next/link";
import { stripe } from "@/lib/stripe";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export default async function BookingSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id } = await searchParams;

  if (!session_id) {
    return (
      <Result title="Missing session" body="No checkout session was provided." />
    );
  }

  const session = await stripe.checkout.sessions.retrieve(session_id);
  const bookingId = session.metadata?.booking_id;

  if (session.payment_status !== "paid" || !bookingId) {
    return (
      <Result
        title="Payment not confirmed"
        body="We couldn't confirm this payment. If you were charged, contact us and we'll sort it out."
      />
    );
  }

  const { data: booking, error: bookingError } = await supabaseAdmin
    .from("bookings")
    .select("*, tutors(name, meeting_link)")
    .eq("id", bookingId)
    .maybeSingle();

  if (bookingError || !booking) {
    return (
      <Result
        title="Booking not found"
        body="Payment succeeded but we couldn't find the booking record. Contact us and we'll fix it."
      />
    );
  }

  if (booking.status !== "paid") {
    await supabaseAdmin
      .from("bookings")
      .update({ status: "paid" })
      .eq("id", bookingId);
  }

  const tutor = booking.tutors as unknown as {
    name: string;
    meeting_link: string;
  };

  return (
    <Result
      title="You're booked!"
      body={`Your session with ${tutor.name} is confirmed. A confirmation email is on its way to ${booking.student_email}.`}
    >
      {tutor.meeting_link && (
        <a
          href={tutor.meeting_link}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-block rounded-full bg-black px-5 py-2 text-sm font-medium text-white dark:bg-white dark:text-black"
        >
          Join meeting link
        </a>
      )}
    </Result>
  );
}

function Result({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-6 dark:bg-black">
      <div className="max-w-md rounded-2xl border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
        <h1 className="text-xl font-semibold">{title}</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{body}</p>
        {children}
        <div className="mt-6">
          <Link href="/" className="text-sm text-zinc-500 hover:underline">
            ← Back to tutors
          </Link>
        </div>
      </div>
    </div>
  );
}
