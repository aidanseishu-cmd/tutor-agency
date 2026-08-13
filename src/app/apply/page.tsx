import Link from "next/link";
import ApplicationForm from "@/components/ApplicationForm";

export default async function ApplyPage({
  searchParams,
}: {
  searchParams: Promise<{ curriculum?: string }>;
}) {
  const { curriculum } = await searchParams;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="mx-auto max-w-2xl px-6 py-16">
        <Link href="/" className="text-sm text-zinc-500 hover:underline">
          ← Back to tutors
        </Link>

        <div className="mt-6 rounded-2xl border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-900">
          <h1 className="text-2xl font-semibold">Not sure which tutor you need?</h1>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">
            Tell us what you&apos;re looking for and we&apos;ll match you with the
            right tutor from our team.
          </p>

          <ApplicationForm defaultCurriculum={curriculum} heading="Apply for a tutor" />
        </div>
      </div>
    </div>
  );
}
