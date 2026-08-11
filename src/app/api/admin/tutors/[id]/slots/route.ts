import { NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { starts_at, ends_at } = (await request.json()) as {
    starts_at?: string;
    ends_at?: string;
  };

  if (!starts_at || !ends_at) {
    return Response.json({ error: "Start and end times are required" }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from("tutor_slots")
    .insert({ tutor_id: id, starts_at, ends_at })
    .select()
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ slot: data }, { status: 201 });
}
