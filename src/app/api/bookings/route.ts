import { NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { withRetry } from "@/lib/with-retry";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { slot_id, student_name, student_email } = body as {
    slot_id?: string;
    student_name?: string;
    student_email?: string;
  };

  if (!slot_id || !student_name?.trim() || !student_email?.trim()) {
    return Response.json({ error: "Missing required fields" }, { status: 400 });
  }

  const { data: slot, error: slotError } = await withRetry(() =>
    supabaseAdmin.from("tutor_slots").select("*").eq("id", slot_id).maybeSingle()
  );

  if (slotError) {
    return Response.json({ error: slotError.message }, { status: 500 });
  }
  if (!slot) {
    return Response.json({ error: "Slot not found" }, { status: 404 });
  }
  if (slot.is_booked) {
    return Response.json({ error: "That time is no longer available" }, { status: 409 });
  }

  // Claim the slot first so two people can't book it at once.
  const { data: claimed, error: claimError } = await withRetry(() =>
    supabaseAdmin
      .from("tutor_slots")
      .update({ is_booked: true })
      .eq("id", slot_id)
      .eq("is_booked", false)
      .select()
      .maybeSingle()
  );

  if (claimError) {
    return Response.json({ error: claimError.message }, { status: 500 });
  }
  if (!claimed) {
    return Response.json({ error: "That time is no longer available" }, { status: 409 });
  }

  const { data: booking, error: bookingError } = await withRetry(() =>
    supabaseAdmin
      .from("bookings")
      .insert({
        tutor_id: slot.tutor_id,
        slot_id: slot.id,
        student_name: student_name.trim(),
        student_email: student_email.trim(),
        status: "pending",
      })
      .select()
      .single()
  );

  if (bookingError) {
    // Release the slot if we failed to record the booking.
    await supabaseAdmin.from("tutor_slots").update({ is_booked: false }).eq("id", slot_id);
    return Response.json({ error: bookingError.message }, { status: 500 });
  }

  return Response.json({ booking }, { status: 201 });
}
