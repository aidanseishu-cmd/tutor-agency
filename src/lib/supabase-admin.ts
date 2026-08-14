import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { cleanEnv } from "@/lib/clean-env";

// Server-only client — bypasses RLS. Never import this in client components.
// Created lazily so a missing env var only breaks the request that needs it,
// not the entire build (Next.js evaluates route modules at build time).
let client: SupabaseClient | null = null;

function getClient() {
  if (!client) {
    client = createClient(
      cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL),
      cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY)
    );
  }
  return client;
}

export const supabaseAdmin: SupabaseClient = new Proxy({} as SupabaseClient, {
  get(_target, prop, receiver) {
    return Reflect.get(getClient(), prop, receiver);
  },
});
