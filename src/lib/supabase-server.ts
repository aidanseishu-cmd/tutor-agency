import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

// A request-scoped Supabase client for Server Components and Route Handlers
// under /tutor and /api/tutor. Reads the session cookie proxy.ts already
// refreshed. Server Components can't write cookies, so setAll is a no-op
// there (wrapped in try/catch) — that's fine since proxy.ts is what keeps
// the session cookie fresh, not this client.
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!.trim(),
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!.trim(),
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from a Server Component — can't set cookies here.
            // proxy.ts already refreshes the session on every navigation.
          }
        },
      },
    }
  );
}
