import Link from "next/link";
import TutorForm from "../TutorForm";

export default function NewTutorPage() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="mx-auto max-w-xl px-6 py-12">
        <Link href="/admin" className="text-sm text-zinc-500 hover:underline">
          ← Back to admin
        </Link>
        <h1 className="mb-6 mt-3 text-2xl font-semibold tracking-tight">
          Add tutor
        </h1>
        <TutorForm />
      </div>
    </div>
  );
}
