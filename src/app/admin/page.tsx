import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase-admin";
import LogoutButton from "./LogoutButton";

export const dynamic = "force-dynamic";

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default async function AdminPage() {
  const [{ data: tutors, error: tutorsError }, { data: bookings, error: bookingsError }] =
    await Promise.all([
      supabaseAdmin.from("tutors").select("*").order("created_at", { ascending: true }),
      supabaseAdmin
        .from("bookings")
        .select("*, tutors(name), tutor_slots(starts_at)")
        .order("created_at", { ascending: false }),
    ]);

  if (tutorsError) throw new Error(tutorsError.message);
  if (bookingsError) throw new Error(bookingsError.message);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="mx-auto max-w-5xl px-6 py-12">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-2xl font-semibold tracking-tight">Admin</h1>
          <LogoutButton />
        </div>

        <section className="mb-12">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Tutors</h2>
            <Link
              href="/admin/tutors/new"
              className="rounded-full bg-black px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-black"
            >
              Add tutor
            </Link>
          </div>
          <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-zinc-100 text-zinc-500 dark:bg-zinc-900">
                <tr>
                  <th className="px-4 py-2 font-medium">Name</th>
                  <th className="px-4 py-2 font-medium">Subjects</th>
                  <th className="px-4 py-2 font-medium">Rate</th>
                  <th className="px-4 py-2"></th>
                </tr>
              </thead>
              <tbody>
                {tutors?.map((tutor) => (
                  <tr key={tutor.id} className="border-t border-zinc-200 dark:border-zinc-800">
                    <td className="whitespace-nowrap px-4 py-2">{tutor.name}</td>
                    <td className="px-4 py-2 text-zinc-500">{tutor.subjects.join(", ")}</td>
                    <td className="whitespace-nowrap px-4 py-2">
                      ${(tutor.hourly_rate_cents / 100).toFixed(0)}/hr
                    </td>
                    <td className="whitespace-nowrap px-4 py-2 text-right">
                      <Link
                        href={`/admin/tutors/${tutor.id}`}
                        className="text-sm text-zinc-500 hover:underline"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
                {tutors?.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-center text-zinc-500">
                      No tutors yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="mb-4 text-lg font-semibold">Bookings</h2>
          <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-zinc-100 text-zinc-500 dark:bg-zinc-900">
                <tr>
                  <th className="px-4 py-2 font-medium">Student</th>
                  <th className="px-4 py-2 font-medium">Tutor</th>
                  <th className="px-4 py-2 font-medium">Time</th>
                  <th className="px-4 py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings?.map((booking) => {
                  const tutor = booking.tutors as unknown as { name: string } | null;
                  const slot = booking.tutor_slots as unknown as { starts_at: string } | null;
                  return (
                    <tr key={booking.id} className="border-t border-zinc-200 dark:border-zinc-800">
                      <td className="whitespace-nowrap px-4 py-2">
                        {booking.student_name}
                        <div className="text-xs text-zinc-500">{booking.student_email}</div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-2">{tutor?.name ?? "—"}</td>
                      <td className="whitespace-nowrap px-4 py-2">
                        {slot ? formatDateTime(slot.starts_at) : "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2">
                        <span
                          className={`rounded-full px-2 py-1 text-xs font-medium ${
                            booking.status === "paid"
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                              : booking.status === "cancelled"
                                ? "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300"
                                : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                          }`}
                        >
                          {booking.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {bookings?.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-center text-zinc-500">
                      No bookings yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
