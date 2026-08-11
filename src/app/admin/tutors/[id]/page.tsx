import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { Tutor, TutorSlot } from "@/types";
import TutorForm from "../TutorForm";
import SlotManager from "./SlotManager";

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

  const { data: slots, error: slotsError } = await supabaseAdmin
    .from("tutor_slots")
    .select("*")
    .eq("tutor_id", id)
    .order("starts_at", { ascending: true })
    .returns<TutorSlot[]>();

  if (slotsError) throw new Error(slotsError.message);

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

        <h2 className="mb-3 mt-10 text-lg font-semibold">Availability</h2>
        <SlotManager tutorId={tutor.id} slots={slots ?? []} />
      </div>
    </div>
  );
}
