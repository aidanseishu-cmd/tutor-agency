import { NextRequest } from "next/server";
import { getCurrentTutor } from "@/lib/tutor-session";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { createSessionCheckout } from "@/lib/session-checkout";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const tutor = await getCurrentTutor();
  if (!tutor) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const { data: session, error: sessionError } = await supabaseAdmin
    .from("sessions")
    .select("id, status, payment_status")
    .eq("id", id)
    .eq("tutor_id", tutor.id)
    .maybeSingle();

  if (sessionError) {
    return Response.json({ error: sessionError.message }, { status: 500 });
  }
  if (!session) {
    return Response.json({ error: "Session not found" }, { status: 404 });
  }
  if (session.status !== "completed" || session.payment_status === "paid") {
    return Response.json({ error: "Session isn't awaiting payment" }, { status: 409 });
  }

  const origin = request.headers.get("origin") ?? new URL(request.url).origin;
  const result = await createSessionCheckout([id], origin);

  if ("error" in result) {
    return Response.json({ error: result.error }, { status: 500 });
  }

  return Response.json({ url: result.url });
}
