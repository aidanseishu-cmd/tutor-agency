type SupabaseResult<T> = { data: T; error: { message: string } | null };

// Supabase occasionally returns a transient auth error under concurrent
// requests (e.g. "JWT issued at future"). Retry a couple times before
// surfacing it as a real failure.
export async function withRetry<T>(
  fn: () => PromiseLike<SupabaseResult<T>>,
  attempts = 3
): Promise<SupabaseResult<T>> {
  let result = await fn();
  for (let i = 1; result.error && i < attempts; i++) {
    await new Promise((resolve) => setTimeout(resolve, 150 * i));
    result = await fn();
  }
  return result;
}
