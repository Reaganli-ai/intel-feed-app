import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Idempotent: ensures public.profiles has a row for this user.
 * Call after login and on authenticated requests so cron (profiles list) always sees the user.
 */
export async function ensureUserProfile(
  supabase: SupabaseClient,
  userId: string,
): Promise<{ ok: true } | { error: string }> {
  const { error } = await supabase.from("profiles").upsert(
    { id: userId },
    { onConflict: "id", ignoreDuplicates: true },
  );
  if (error) return { error: error.message };
  return { ok: true };
}
