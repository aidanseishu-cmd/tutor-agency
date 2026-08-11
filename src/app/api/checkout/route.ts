import { NextRequest } from "next/server";
import { stripe } from "@/lib/stripe";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(request: NextRequest) {
  const { booking_id } = (await request.json()) as { booking_id?: string };

  if (!booking_id) {
    return Response.json({ error: "Missing booking_id" }, { status: 400 });
  }

  const { data: booking, error: bookingError } = await supabaseAdmin
    .from("bookings")
    .select("*, tutors(name, hourly_rate_cents)")
    .eq("id", booking_id)
    .maybeSingle();

  if (bookingError) {
    return Response.json({ error: bookingError.message }, { status: 500 });
  }
  if (!booking) {
    return Response.json({ error: "Booking not found" }, { status: 404 });
  }
  if (booking.status !== "pending") {
    return Response.json({ error: "Booking is not payable" }, { status: 409 });
  }

  const tutor = booking.tutors as unknown as {
    name: string;
    hourly_rate_cents: number;
  };

  const origin = request.headers.get("origin") ?? new URL(request.url).origin;

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: `1-hour session with ${tutor.name}`,
          },
          unit_amount: tutor.hourly_rate_cents,
        },
        quantity: 1,
      },
    ],
    customer_email: booking.student_email,
    success_url: `${origin}/booking-success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/api/bookings/${booking.id}/cancel`,
    metadata: { booking_id: booking.id },
  });

  await supabaseAdmin
    .from("bookings")
    .update({ stripe_session_id: session.id })
    .eq("id", booking.id);

  return Response.json({ url: session.url });
}
