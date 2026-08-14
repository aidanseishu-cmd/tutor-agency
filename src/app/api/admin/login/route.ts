import { NextRequest } from "next/server";
import { cleanEnv } from "@/lib/clean-env";

export async function POST(request: NextRequest) {
  const { password } = (await request.json()) as { password?: string };

  if (!password || password !== cleanEnv(process.env.ADMIN_PASSWORD)) {
    return Response.json({ error: "Incorrect password" }, { status: 401 });
  }

  const response = Response.json({ ok: true });
  response.headers.set(
    "Set-Cookie",
    `admin_session=${password}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 7}${
      process.env.NODE_ENV === "production" ? "; Secure" : ""
    }`
  );
  return response;
}
