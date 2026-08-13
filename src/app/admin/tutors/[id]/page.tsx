import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { Tutor } from "@/types";
import TutorForm from "../TutorForm";
import InviteTutorButton from "./InviteTutorButton";

export const dynamic = "force-dynamic";

export default async function EditTutorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const { data: tutor, error: tutorError } = await supabaseAdmin
    .from("tutors")
    .select("*")
    .eq("id", id)
    .maybeSingle<Tutor>();

  if (tutorError) throw new Error(tutorError.message);
  if (!tutor) notFound();

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="mx-auto max-w-xl px-6 py-12">
        <Link href="/admin" className="text-sm text-zinc-500 hover:underline">
          ← Back to admin
        </Link>
        <h1 className="mb-6 mt-3 text-2xl font-semibold tracking-tight">
          Edit {tutor.name}
        </h1>

        <TutorForm tutor={tutor} />

        <h2 className="mb-3 mt-10 text-lg font-semibold">Dashboard access</h2>
        <InviteTutorButton tutorId={tutor.id} hasLogin={!!tutor.auth_user_id} />
      </div>
    </div>
  );
}
