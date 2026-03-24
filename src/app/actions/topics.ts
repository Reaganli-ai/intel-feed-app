"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabase } from "@/lib/supabase/server";
import { ensureUserProfile } from "@/lib/ensure-profile";

export async function addTopic(formData: FormData) {
  const supabase = await createServerSupabase();
  if (!supabase) return { error: "no_db" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "auth" };

  const ensured = await ensureUserProfile(supabase, user.id);
  if ("error" in ensured) return { error: ensured.error };

  const label = formData.get("label")?.toString().trim();
  if (!label) return { error: "empty" };

  const { error } = await supabase.from("topics").insert({
    user_id: user.id,
    label,
  });

  if (error) return { error: error.message };

  revalidatePath("/");
  revalidatePath("/onboarding");
  return { ok: true };
}

export async function deleteTopic(formData: FormData) {
  const supabase = await createServerSupabase();
  if (!supabase) return { error: "no_db" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "auth" };

  const ensured = await ensureUserProfile(supabase, user.id);
  if ("error" in ensured) return { error: ensured.error };

  const id = formData.get("id")?.toString();
  if (!id) return { error: "empty" };

  const { error } = await supabase
    .from("topics")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/");
  revalidatePath("/onboarding");
  return { ok: true };
}
