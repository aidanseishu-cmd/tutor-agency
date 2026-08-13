import { getCurrentTutor } from "@/lib/tutor-session";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { Application, TutoringSession } from "@/types";
import { curriculumLabel } from "@/lib/curriculums";
import LogoutButton from "./LogoutButton";
import SessionManager from "./SessionManager";

export const dynamic = "force-dynamic";

export default async function TutorDashboardPage() {
  const tutor = await getCurrentTutor();

  if (!tutor) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-6 text-center dark:bg-black">
        <p className="text-sm text-zinc-500">
          We couldn&apos;t find a tutor profile linked to your account. Contact the
          agency to get this fixed.
        </p>
      </div>
    );
  }

  const [{ data: applications, error: applicationsError }, { data: sessions, error: sessionsError }] =
    await Promise.all([
      supabaseAdmin
        .from("applications")
        .select("*")
        .eq("matched_tutor_id", tutor.id)
        .order("matched_at", { ascending: false }),
      supabaseAdmin
        .from("sessions")
        .select("*")
        .eq("tutor_id", tutor.id)
        .order("scheduled_at", { ascending: false }),
    ]);

  if (applicationsError) throw new Error(applicationsError.message);
  if (sessionsError) throw new Error(sessionsError.message);

  const sessionsByApplication = new Map<string, TutoringSession[]>();
  (sessions as TutoringSession[])?.forEach((session) => {
    const list = sessionsByApplication.get(session.application_id) ?? [];
    list.push(session);
    sessionsByApplication.set(session.application_id, list);
  });

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="mx-auto max-w-4xl px-6 py-12">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-2xl font-semibold tracking-tight">
            Welcome, {tutor.name}
          </h1>
          <LogoutButton />
        </div>

        <section>
          <h2 className="mb-4 text-lg font-semibold">Your students</h2>
          <div className="space-y-3">
            {(applications as Application[])?.map((application) => (
              <div
                key={application.id}
                className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{application.student_name}</span>
                  <span className="text-xs text-zinc-500">
                    {application.student_email}
                  </span>
                </div>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  {curriculumLabel(application.curriculum)} — {application.subject} (age{" "}
                  {application.age_range})
                </p>
                {application.message && (
                  <p className="mt-1 text-sm text-zinc-500">
                    &ldquo;{application.message}&rdquo;
                  </p>
                )}

                <SessionManager
                  applicationId={application.id}
                  sessions={sessionsByApplication.get(application.id) ?? []}
                />
              </div>
            ))}
            {(!applications || applications.length === 0) && (
              <p className="rounded-xl border border-zinc-200 px-4 py-6 text-center text-sm text-zinc-500 dark:border-zinc-800">
                No students matched yet.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
