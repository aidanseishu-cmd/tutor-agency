import { NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const { data: booking } = await supabaseAdmin
    .from("bookings")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (booking && booking.status === "pending") {
    await supabaseAdmin.from("bookings").update({ status: "cancelled" }).eq("id", id);
    await supabaseAdmin
      .from("tutor_slots")
      .update({ is_booked: false })
      .eq("id", booking.slot_id);
  }

  const origin = request.nextUrl.origin;
  const redirectTo = booking ? `${origin}/tutors/${booking.tutor_id}` : origin;
  return Response.redirect(redirectTo, 303);
}
