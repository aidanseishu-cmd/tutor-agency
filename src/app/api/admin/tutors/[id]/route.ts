import { NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const { name, email, bio, subjects, hourly_rate_cents, meeting_link, curriculums, age_ranges } =
    body as {
      name?: string;
      email?: string;
      bio?: string;
      subjects?: string;
      hourly_rate_cents?: number;
      meeting_link?: string;
      curriculums?: string[];
      age_ranges?: string[];
    };

  if (!name?.trim() || !email?.trim() || !hourly_rate_cents) {
    return Response.json({ error: "Name, email, and rate are required" }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from("tutors")
    .update({
      name: name.trim(),
      email: email.trim(),
      bio: bio?.trim() ?? "",
      subjects: (subjects ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      hourly_rate_cents,
      meeting_link: meeting_link?.trim() ?? "",
      curriculums: curriculums ?? [],
      age_ranges: age_ranges ?? [],
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ tutor: data });
}
