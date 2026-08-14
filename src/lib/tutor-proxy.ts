import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cleanEnv } from "@/lib/clean-env";

// Handles the /tutor and /api/tutor branch of src/proxy.ts. Next.js only
// supports one proxy.ts per project, so this logic lives here and gets
// imported rather than living in a second proxy file.
export async function handleTutorAuth(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL),
    cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // getClaims() validates the JWT (unlike getSession()) — this is only an
  // optimistic "is there a plausible session" check to decide redirect vs.
  // not. Real authorization happens per-request in src/lib/tutor-session.ts.
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data) {
    if (request.nextUrl.pathname.startsWith("/api/")) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.redirect(new URL("/tutor/login", request.url));
  }

  return response;
}
