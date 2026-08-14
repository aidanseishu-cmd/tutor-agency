import Stripe from "stripe";
import { cleanEnv } from "@/lib/clean-env";

// Created lazily so a missing env var only breaks the request that needs it,
// not the entire build (Next.js evaluates route modules at build time).
let client: Stripe | null = null;

function getClient() {
  if (!client) {
    client = new Stripe(cleanEnv(process.env.STRIPE_SECRET_KEY));
  }
  return client;
}

export const stripe: Stripe = new Proxy({} as Stripe, {
  get(_target, prop, receiver) {
    return Reflect.get(getClient(), prop, receiver);
  },
});
