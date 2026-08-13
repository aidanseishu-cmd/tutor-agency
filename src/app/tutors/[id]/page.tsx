import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Tutor } from "@/types";
import { initials, avatarColor } from "@/lib/avatar";
import { curriculumLabel } from "@/lib/curriculums";
import ApplicationForm from "@/components/ApplicationForm";

export const dynamic = "force-dynamic";

const TUTOR_PUBLIC_COLUMNS =
  "id, name, bio, subjects, hourly_rate_cents, photo_url, curriculums, age_ranges, created_at";

export default async function TutorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const { data: tutor, error: tutorError } = await supabase
    .from("tutors")
    .select(TUTOR_PUBLIC_COLUMNS)
    .eq("id", id)
    .maybeSingle<Tutor>();

  if (tutorError) throw new Error(tutorError.message);
  if (!tutor) notFound();

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="mx-auto max-w-3xl px-6 py-16">
        <Link href="/" className="text-sm text-zinc-500 hover:underline">
          ← Back to tutors
        </Link>

        <div className="mt-6 rounded-2xl border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center gap-4">
            <div
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-lg font-semibold ${avatarColor(tutor.name)}`}
            >
              {initials(tutor.name)}
            </div>
            <h1 className="text-2xl font-semibold">{tutor.name}</h1>
          </div>
          <p className="mt-3 text-zinc-600 dark:text-zinc-400">{tutor.bio}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {tutor.subjects.map((subject) => (
              <span
                key={subject}
                className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
              >
                {subject}
              </span>
            ))}
          </div>
          {tutor.curriculums.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {tutor.curriculums.map((c) => (
                <span
                  key={c}
                  className="rounded-full bg-sky-100 px-3 py-1 text-xs font-medium text-sky-700 dark:bg-sky-950 dark:text-sky-300"
                >
                  {curriculumLabel(c)}
                </span>
              ))}
            </div>
          )}
          <p className="mt-4 text-lg font-medium">
            ${(tutor.hourly_rate_cents / 100).toFixed(0)}/hr
          </p>

          <ApplicationForm
            tutorId={tutor.id}
            tutorSubjects={tutor.subjects}
            heading={`Apply to work with ${tutor.name}`}
          />
        </div>
      </div>
    </div>
  );
}
