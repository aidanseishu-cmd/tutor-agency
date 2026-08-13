import { NextRequest } from "next/server";
import { getCurrentTutor } from "@/lib/tutor-session";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { withRetry } from "@/lib/with-retry";

export async function POST(request: NextRequest) {
  const tutor = await getCurrentTutor();
  if (!tutor) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { application_id, scheduled_at, duration_minutes } = (await request.json()) as {
    application_id?: string;
    scheduled_at?: string;
    duration_minutes?: number;
  };

  if (!application_id || !scheduled_at) {
    return Response.json({ error: "Missing required fields" }, { status: 400 });
  }

  // Scope to this tutor's own matched applications only — never trust a
  // client-supplied tutor_id.
  const { data: application, error: applicationError } = await supabaseAdmin
    .from("applications")
    .select("id, matched_tutor_id")
    .eq("id", application_id)
    .eq("matched_tutor_id", tutor.id)
    .maybeSingle();

  if (applicationError) {
    return Response.json({ error: applicationError.message }, { status: 500 });
  }
  if (!application) {
    return Response.json({ error: "Application not found" }, { status: 404 });
  }

  const { data: session, error } = await withRetry(() =>
    supabaseAdmin
      .from("sessions")
      .insert({
        tutor_id: tutor.id,
        application_id,
        scheduled_at,
        duration_minutes: duration_minutes ?? 60,
        rate_cents: tutor.hourly_rate_cents,
      })
      .select()
      .single()
  );

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ session }, { status: 201 });
}
