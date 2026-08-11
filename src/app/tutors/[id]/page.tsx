import Link from "next/link";
import { notFound } from "next/navigation";
import { mockTutors } from "@/lib/mock-data";

const mockSlots = [
  "Mon 4:00 PM",
  "Mon 5:00 PM",
  "Wed 3:00 PM",
  "Thu 6:00 PM",
  "Fri 2:00 PM",
];

export default async function TutorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const tutor = mockTutors.find((t) => t.id === id);

  if (!tutor) notFound();

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="mx-auto max-w-3xl px-6 py-16">
        <Link href="/" className="text-sm text-zinc-500 hover:underline">
          ← Back to tutors
        </Link>

        <div className="mt-6 rounded-2xl border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-semibold">{tutor.name}</h1>
            <span className="text-sm text-zinc-500">
              ★ {tutor.rating.toFixed(1)}
            </span>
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
          <p className="mt-4 text-lg font-medium">
            ${(tutor.hourly_rate_cents / 100).toFixed(0)}/hr
          </p>

          <h2 className="mt-8 mb-3 text-lg font-semibold">
            Pick a time
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {mockSlots.map((slot) => (
              <button
                key={slot}
                className="rounded-lg border border-zinc-200 px-4 py-3 text-sm font-medium transition hover:border-black dark:border-zinc-700 dark:hover:border-white"
              >
                {slot}
              </button>
            ))}
          </div>
          <p className="mt-4 text-xs text-zinc-500">
            Booking + payment coming next — this is a placeholder slot picker.
          </p>
        </div>
      </div>
    </div>
  );
}
