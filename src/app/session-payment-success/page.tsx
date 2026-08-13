import Link from "next/link";
import { stripe } from "@/lib/stripe";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export default async function SessionPaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string; cancelled?: string }>;
}) {
  const { session_id, cancelled } = await searchParams;

  if (cancelled) {
    return (
      <Result
        title="Payment not completed"
        body="No worries — the payment link is still valid. You can pay whenever you're ready."
      />
    );
  }

  if (!session_id) {
    return <Result title="Missing session" body="No checkout session was provided." />;
  }

  const checkoutSession = await stripe.checkout.sessions.retrieve(session_id);
  const sessionIds = checkoutSession.metadata?.session_ids?.split(",").filter(Boolean) ?? [];

  if (checkoutSession.payment_status !== "paid" || sessionIds.length === 0) {
    return (
      <Result
        title="Payment not confirmed"
        body="We couldn't confirm this payment. If you were charged, contact us and we'll sort it out."
      />
    );
  }

  const { error } = await supabaseAdmin
    .from("sessions")
    .update({ payment_status: "paid" })
    .in("id", sessionIds)
    .eq("payment_status", "invoiced");

  if (error) {
    return (
      <Result
        title="Payment succeeded"
        body="Payment succeeded but we couldn't update our records. Contact us and we'll fix it."
      />
    );
  }

  return (
    <Result
      title="Payment received!"
      body={`Thanks — your payment for ${sessionIds.length} session${sessionIds.length > 1 ? "s" : ""} has been received.`}
    />
  );
}

function Result({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-6 dark:bg-black">
      <div className="max-w-md rounded-2xl border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
        <h1 className="text-xl font-semibold">{title}</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{body}</p>
        <div className="mt-6">
          <Link href="/" className="text-sm text-zinc-500 hover:underline">
            ← Back to TutorHub
          </Link>
        </div>
      </div>
    </div>
  );
}
