import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { Tutor } from "@/types";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { data: tutors, error } = await supabase
    .from("tutors")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <header className="border-b border-zinc-200 dark:border-zinc-800">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <span className="text-lg font-semibold tracking-tight">TutorHub</span>
          <Link
            href="#tutors"
            className="rounded-full bg-black px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-black"
          >
            Find a tutor
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-6 py-20 text-center">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Learn faster with a tutor who gets you
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-zinc-600 dark:text-zinc-400">
          Book vetted, one-on-one tutors for math, coding, languages, and
          test prep. Pick a time, pay securely, and join your session on
          Zoom or Google Meet.
        </p>
      </section>

      <section id="tutors" className="mx-auto max-w-5xl px-6 pb-24">
        <h2 className="mb-6 text-2xl font-semibold tracking-tight">
          Available tutors
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {(tutors as Tutor[])?.map((tutor) => (
            <Link
              key={tutor.id}
              href={`/tutors/${tutor.id}`}
              className="rounded-2xl border border-zinc-200 bg-white p-6 transition hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="mb-3">
                <span className="font-semibold">{tutor.name}</span>
              </div>
              <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
                {tutor.bio}
              </p>
              <div className="mb-4 flex flex-wrap gap-2">
                {tutor.subjects.map((subject) => (
                  <span
                    key={subject}
                    className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                  >
                    {subject}
                  </span>
                ))}
              </div>
              <span className="text-sm font-medium">
                ${(tutor.hourly_rate_cents / 100).toFixed(0)}/hr
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
