import { Resend } from "resend";
import { cleanEnv } from "@/lib/clean-env";

// Created lazily so a missing env var only breaks the request that needs it,
// not the entire build (Next.js evaluates route modules at build time).
let client: Resend | null = null;

function getClient() {
  if (!client) {
    client = new Resend(cleanEnv(process.env.RESEND_API_KEY));
  }
  return client;
}

export const resend: Resend = new Proxy({} as Resend, {
  get(_target, prop, receiver) {
    return Reflect.get(getClient(), prop, receiver);
  },
});

// Resend's shared sandbox sender — swap for a verified domain address once one is set up.
export const FROM_EMAIL = "TutorHub <onboarding@resend.dev>";
