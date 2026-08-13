import { createSupabaseServerClient } from "@/lib/supabase-server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { Tutor } from "@/types";

// Every /tutor/* page and /api/tutor/* route must call this first, then scope
// every subsequent query with .eq("tutor_id", tutor.id). Authorization lives
// in application code here — same pattern as /api/admin/* — not in Postgres
// RLS, so there's one mental model for privileged access across the app.
export async function getCurrentTutor(): Promise<Tutor | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims?.sub) {
    return null;
  }

  const { data: tutor, error: tutorError } = await supabaseAdmin
    .from("tutors")
    .select("*")
    .eq("auth_user_id", data.claims.sub)
    .maybeSingle<Tutor>();

  if (tutorError || !tutor) {
    return null;
  }

  return tutor;
}
