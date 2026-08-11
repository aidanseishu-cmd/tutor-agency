import { NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { name, bio, subjects, hourly_rate_cents, meeting_link } = body as {
    name?: string;
    bio?: string;
    subjects?: string;
    hourly_rate_cents?: number;
    meeting_link?: string;
  };

  if (!name?.trim() || !hourly_rate_cents) {
    return Response.json({ error: "Name and rate are required" }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from("tutors")
    .insert({
      name: name.trim(),
      bio: bio?.trim() ?? "",
      subjects: (subjects ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      hourly_rate_cents,
      meeting_link: meeting_link?.trim() ?? "",
    })
    .select()
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ tutor: data }, { status: 201 });
}
