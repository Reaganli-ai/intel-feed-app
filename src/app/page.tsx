import { createServerSupabase } from "@/lib/supabase/server";
import { getLocaleFromCookies } from "@/lib/locale-server";
import { SetupBanner } from "@/components/setup-banner";
import { FeedView } from "@/components/feed-view";
import type { ArticleWithTopic } from "@/lib/types";

export default async function Home() {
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

  const { data: topicRows } = await supabase
    .from("topics")
    .select("id")
    .eq("user_id", user.id);

  const { data: articles } = await supabase
    .from("articles")
    .select("id, topic_id, title, summary, source_url, published_at, topics ( label )")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const rows = (articles ?? []) as unknown as ArticleWithTopic[];

  return (
    <FeedView articles={rows} topicCount={topicRows?.length ?? 0} />
  );
}
