import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { cleanEnv } from "@/lib/clean-env";

// Created lazily so a missing env var only breaks the request that needs it,
// not the entire build (Next.js evaluates route modules at build time).
let client: SupabaseClient | null = null;

function getClient() {
  if (!client) {
    client = createClient(
      cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL),
      cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
    );
  }
  return client;
}

export const supabase: SupabaseClient = new Proxy({} as SupabaseClient, {
  get(_target, prop, receiver) {
    return Reflect.get(getClient(), prop, receiver);
  },
});
