import { createServerSupabase } from "@/lib/supabase/server";
import { getLocaleFromCookies } from "@/lib/locale-server";
import { SetupBanner } from "@/components/setup-banner";
import { TopicOnboarding } from "@/components/topic-onboarding";
import type { TopicRow } from "@/lib/types";

export default async function OnboardingPage() {
  const locale = await getLocaleFromCookies();
  const supabase = await createServerSupabase();

  if (!supabase) {
    return <SetupBanner locale={locale} />;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: topics } = await supabase
    .from("topics")
    .select("id, label")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  return <TopicOnboarding topics={(topics as TopicRow[]) ?? []} />;
}
