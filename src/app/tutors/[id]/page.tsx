import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Tutor, TutorSlot } from "@/types";

export const dynamic = "force-dynamic";

function formatSlot(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default async function TutorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const { data: tutor, error: tutorError } = await supabase
    .from("tutors")
    .select("*")
    .eq("id", id)
    .maybeSingle<Tutor>();

  if (tutorError) throw new Error(tutorError.message);
  if (!tutor) notFound();

  const { data: slots, error: slotsError } = await supabase
    .from("tutor_slots")
    .select("*")
    .eq("tutor_id", id)
    .eq("is_booked", false)
    .order("starts_at", { ascending: true })
    .returns<TutorSlot[]>();

  if (slotsError) throw new Error(slotsError.message);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="mx-auto max-w-3xl px-6 py-16">
        <Link href="/" className="text-sm text-zinc-500 hover:underline">
          ← Back to tutors
        </Link>

        <div className="mt-6 rounded-2xl border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-900">
          <h1 className="text-2xl font-semibold">{tutor.name}</h1>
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
          <p className="mt-4 text-lg font-medium">
            ${(tutor.hourly_rate_cents / 100).toFixed(0)}/hr
          </p>

          <h2 className="mt-8 mb-3 text-lg font-semibold">Pick a time</h2>
          {slots && slots.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {slots.map((slot) => (
                <button
                  key={slot.id}
                  className="rounded-lg border border-zinc-200 px-4 py-3 text-sm font-medium transition hover:border-black dark:border-zinc-700 dark:hover:border-white"
                >
                  {formatSlot(slot.starts_at)}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-sm text-zinc-500">
              No open times right now — check back soon.
            </p>
          )}
          <p className="mt-4 text-xs text-zinc-500">
            Booking + payment coming next — slot buttons aren&apos;t wired up
            yet.
          </p>
        </div>
      </div>
    </div>
  );
}
