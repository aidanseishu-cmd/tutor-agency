import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { Application, Tutor } from "@/types";
import LogoutButton from "./LogoutButton";
import ApplicationsTable from "./ApplicationsTable";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [
    { data: tutors, error: tutorsError },
    { data: applications, error: applicationsError },
  ] = await Promise.all([
    supabaseAdmin.from("tutors").select("*").order("created_at", { ascending: true }),
    supabaseAdmin
      .from("applications")
      .select("*")
      .eq("status", "pending")
      .order("created_at", { ascending: true }),
  ]);

  if (tutorsError) throw new Error(tutorsError.message);
  if (applicationsError) throw new Error(applicationsError.message);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="mx-auto max-w-5xl px-6 py-12">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-2xl font-semibold tracking-tight">Admin</h1>
          <div className="flex items-center gap-4">
            <Link href="/admin/sessions" className="text-sm text-zinc-500 hover:underline">
              All sessions
            </Link>
            <Link href="/admin/payouts" className="text-sm text-zinc-500 hover:underline">
              Payouts
            </Link>
            <LogoutButton />
          </div>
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
          <h2 className="mb-4 text-lg font-semibold">Pending applications</h2>
          <ApplicationsTable
            applications={(applications ?? []) as Application[]}
            tutors={(tutors ?? []) as Tutor[]}
          />
        </section>
      </div>
    </div>
  );
}
