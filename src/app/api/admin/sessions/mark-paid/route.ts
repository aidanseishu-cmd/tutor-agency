import { NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(request: NextRequest) {
  const { session_ids } = (await request.json()) as { session_ids?: string[] };

  if (!session_ids || session_ids.length === 0) {
    return Response.json({ error: "No sessions provided" }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from("sessions")
    .update({ tutor_paid_at: new Date().toISOString() })
    .in("id", session_ids)
    .eq("status", "completed")
    .eq("payment_status", "paid")
    .is("tutor_paid_at", null)
    .select();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ sessions: data });
}
