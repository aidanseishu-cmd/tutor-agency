import { NextRequest } from "next/server";
import { getCurrentTutor } from "@/lib/tutor-session";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { createSessionCheckout } from "@/lib/session-checkout";
import { SessionStatus } from "@/types";

const VALID_STATUSES: SessionStatus[] = [
  "completed",
  "student_no_show",
  "tutor_no_show",
  "cancelled",
];

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const tutor = await getCurrentTutor();
  if (!tutor) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { status } = (await request.json()) as { status?: SessionStatus };

  if (!status || !VALID_STATUSES.includes(status)) {
    return Response.json({ error: "Invalid status" }, { status: 400 });
  }

  const { data: updated, error } = await supabaseAdmin
    .from("sessions")
    .update({ status })
    .eq("id", id)
    .eq("tutor_id", tutor.id)
    .eq("status", "scheduled")
    .select()
    .maybeSingle();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
  if (!updated) {
    return Response.json(
      { error: "Session not found, not yours, or already marked" },
      { status: 409 }
    );
  }

  if (status === "completed") {
    const origin = request.headers.get("origin") ?? new URL(request.url).origin;
    const result = await createSessionCheckout([id], origin);
    if ("error" in result) {
      // The status change already succeeded; surface the payment issue
      // separately so the admin/tutor can retry via "regenerate link"
      // rather than losing the completed-session record.
      return Response.json(
        { session: updated, warning: `Marked completed, but payment link failed: ${result.error}` },
        { status: 200 }
      );
    }
    // Reflect the payment_status/stripe_session_id createSessionCheckout just wrote.
    updated.payment_status = "invoiced";
    updated.stripe_session_id = result.checkoutSessionId;
  }

  return Response.json({ session: updated });
}
