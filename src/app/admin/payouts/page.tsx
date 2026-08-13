import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase-admin";
import MarkPaidButton from "./MarkPaidButton";

export const dynamic = "force-dynamic";

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default async function PayoutsPage() {
  const { data: sessions, error } = await supabaseAdmin
    .from("sessions")
    .select("*, tutors(name)")
    .eq("status", "completed")
    .eq("payment_status", "paid")
    .is("tutor_paid_at", null)
    .order("scheduled_at", { ascending: true });

  if (error) throw new Error(error.message);

  const byTutor = new Map<
    string,
    { name: string; sessions: typeof sessions }
  >();
  (sessions ?? []).forEach((session) => {
    const tutorName = (session.tutors as unknown as { name: string })?.name ?? "Unknown";
    const entry = byTutor.get(session.tutor_id) ?? { name: tutorName, sessions: [] };
    entry.sessions.push(session);
    byTutor.set(session.tutor_id, entry);
  });

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="mx-auto max-w-4xl px-6 py-12">
        <Link href="/admin" className="text-sm text-zinc-500 hover:underline">
          ← Back to admin
        </Link>
        <h1 className="mb-6 mt-3 text-2xl font-semibold tracking-tight">
          Tutor payouts
        </h1>

        {byTutor.size === 0 && (
          <p className="rounded-xl border border-zinc-200 px-4 py-6 text-center text-sm text-zinc-500 dark:border-zinc-800">
            Nothing owed right now.
          </p>
        )}

        <div className="space-y-6">
          {[...byTutor.entries()].map(([tutorId, { name, sessions: tutorSessions }]) => {
            const totalCents = tutorSessions.reduce(
              (sum, s) => sum + Math.round((s.rate_cents * s.duration_minutes) / 60),
              0
            );
            return (
              <div
                key={tutorId}
                className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <span className="font-semibold">{name}</span>
                    <span className="ml-2 text-sm text-zinc-500">
                      ${(totalCents / 100).toFixed(2)} owed
                    </span>
                  </div>
                  <MarkPaidButton sessionIds={tutorSessions.map((s) => s.id)} />
                </div>
                <ul className="space-y-1 text-sm text-zinc-600 dark:text-zinc-400">
                  {tutorSessions.map((s) => (
                    <li key={s.id}>
                      {formatDateTime(s.scheduled_at)} · {s.duration_minutes} min · $
                      {(Math.round((s.rate_cents * s.duration_minutes) / 60) / 100).toFixed(2)}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
