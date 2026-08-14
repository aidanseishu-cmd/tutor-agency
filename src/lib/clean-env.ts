// Strips ALL whitespace (not just leading/trailing) from an env var value.
// A plain .trim() wasn't enough — dashboard paste-parsing (Vercel, etc.) can
// leave a stray newline or space *inside* a secret, which .trim() doesn't
// touch but which the Fetch API's Headers.set() rejects outright once that
// value is used as a header (e.g. Supabase's apikey/Authorization headers).
// None of these secrets legitimately contain whitespace, so stripping all of
// it is always safe.
export function cleanEnv(value: string | undefined): string {
  return (value ?? "").replace(/\s/g, "");
}
