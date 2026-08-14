import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { handleTutorAuth } from "@/lib/tutor-proxy";
import { cleanEnv } from "@/lib/clean-env";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    if (pathname === "/admin/login" || pathname === "/api/admin/login") {
      return NextResponse.next();
    }

    const session = request.cookies.get("admin_session")?.value;
    if (session !== cleanEnv(process.env.ADMIN_PASSWORD)) {
      if (pathname.startsWith("/api/")) {
        return Response.json({ error: "Unauthorized" }, { status: 401 });
      }
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }

    return NextResponse.next();
  }

  if (pathname.startsWith("/tutor") || pathname.startsWith("/api/tutor")) {
    if (pathname === "/tutor/login" || pathname === "/api/tutor/login") {
      return NextResponse.next();
    }
    return handleTutorAuth(request);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*", "/tutor/:path*", "/api/tutor/:path*"],
};
