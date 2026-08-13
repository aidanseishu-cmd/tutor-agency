import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

const STATUS_STYLES: Record<string, string> = {
  scheduled: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  completed: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  student_no_show: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  tutor_no_show: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
};

export default async function AllSessionsPage() {
  const { data: sessions, error } = await supabaseAdmin
    .from("sessions")
    .select("*, tutors(name), applications(student_name)")
    .order("scheduled_at", { ascending: false });

  if (error) throw new Error(error.message);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="mx-auto max-w-5xl px-6 py-12">
        <Link href="/admin" className="text-sm text-zinc-500 hover:underline">
          ← Back to admin
        </Link>
        <h1 className="mb-6 mt-3 text-2xl font-semibold tracking-tight">
          All sessions
        </h1>

        <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-zinc-100 text-zinc-500 dark:bg-zinc-900">
              <tr>
                <th className="px-4 py-2 font-medium">Tutor</th>
                <th className="px-4 py-2 font-medium">Student</th>
                <th className="px-4 py-2 font-medium">When</th>
                <th className="px-4 py-2 font-medium">Status</th>
                <th className="px-4 py-2 font-medium">Payment</th>
                <th className="px-4 py-2 font-medium">Paid to tutor</th>
              </tr>
            </thead>
            <tbody>
              {sessions?.map((s) => {
                const tutorName = (s.tutors as unknown as { name: string })?.name ?? "—";
                const studentName =
                  (s.applications as unknown as { student_name: string })?.student_name ?? "—";
                return (
                  <tr key={s.id} className="border-t border-zinc-200 dark:border-zinc-800">
                    <td className="whitespace-nowrap px-4 py-2">{tutorName}</td>
                    <td className="whitespace-nowrap px-4 py-2">{studentName}</td>
                    <td className="whitespace-nowrap px-4 py-2">
                      {formatDateTime(s.scheduled_at)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${STATUS_STYLES[s.status]}`}
                      >
                        {s.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-2 text-zinc-500">
                      {s.payment_status}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2 text-zinc-500">
                      {s.tutor_paid_at ? formatDateTime(s.tutor_paid_at) : "—"}
                    </td>
                  </tr>
                );
              })}
              {sessions?.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-zinc-500">
                    No sessions logged yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
