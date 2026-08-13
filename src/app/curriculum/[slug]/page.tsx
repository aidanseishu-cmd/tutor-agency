import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { supabase } from "@/lib/supabase";
import { Tutor } from "@/types";
import { initials, avatarColor } from "@/lib/avatar";
import { CURRICULUMS, getCurriculum } from "@/lib/curriculums";
import ApplicationForm from "@/components/ApplicationForm";

export const revalidate = 3600;

const TUTOR_PUBLIC_COLUMNS =
  "id, name, bio, subjects, hourly_rate_cents, photo_url, curriculums, age_ranges, created_at";

export function generateStaticParams() {
  return CURRICULUMS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const curriculum = getCurriculum(slug);
  if (!curriculum) return {};

  return {
    title: curriculum.seoTitle,
    description: curriculum.seoDescription,
  };
}

export default async function CurriculumPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const curriculum = getCurriculum(slug);
  if (!curriculum) notFound();

  const { data: tutors, error } = await supabase
    .from("tutors")
    .select(TUTOR_PUBLIC_COLUMNS)
    .contains("curriculums", [slug])
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <header className="border-b border-zinc-200 dark:border-zinc-800">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            TutorHub
          </Link>
          <Link
            href={`/apply?curriculum=${slug}`}
            className="rounded-full bg-black px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-black"
          >
            Apply now
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-6 py-16 text-center">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          {curriculum.label} Tutors
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-zinc-600 dark:text-zinc-400">
          {curriculum.intro}
        </p>
      </section>

      <section className="mx-auto max-w-5xl px-6 pb-24">
        <h2 className="mb-6 text-2xl font-semibold tracking-tight">
          {curriculum.label} tutors on our team
        </h2>
        {tutors && tutors.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {(tutors as Tutor[]).map((tutor) => (
              <Link
                key={tutor.id}
                href={`/tutors/${tutor.id}`}
                className="rounded-2xl border border-zinc-200 bg-white p-6 transition hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="mb-3 flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${avatarColor(tutor.name)}`}
                  >
                    {initials(tutor.name)}
                  </div>
                  <span className="font-semibold">{tutor.name}</span>
                </div>
                <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
                  {tutor.bio}
                </p>
                <div className="flex flex-wrap gap-2">
                  {tutor.subjects.map((subject) => (
                    <span
                      key={subject}
                      className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                    >
                      {subject}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-zinc-500">
            We&apos;re matching {curriculum.label} students with tutors as they join —
            apply below and we&apos;ll find the right fit.
          </p>
        )}
      </section>

      <section className="mx-auto max-w-2xl px-6 pb-24">
        <div className="rounded-2xl border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-900">
          <ApplicationForm
            defaultCurriculum={slug}
            heading={`Apply for a ${curriculum.label} tutor`}
          />
        </div>
      </section>
    </div>
  );
}
