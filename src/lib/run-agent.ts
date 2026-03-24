import type { SupabaseClient } from "@supabase/supabase-js";
import { generateMockArticlesForTopic } from "@/lib/agent-mock";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Fetches topics for the user, replaces their articles with a fresh mock batch.
 * All reads/writes are scoped with `user_id = userId` (required when using the service role).
 * Swap `generateMockArticlesForTopic` for a Claude + web search call when ready.
 */
export async function runIntelAgentForUser(
  supabase: SupabaseClient,
  userId: string,
): Promise<{ topics: number; articles: number } | { error: string }> {
  if (!UUID_RE.test(userId)) {
    return { error: "invalid_user_id" };
  }

  const { data: topics, error: topicsError } = await supabase
    .from("topics")
    .select("id, label, user_id")
    .eq("user_id", userId);

  if (topicsError) return { error: topicsError.message };
  if (!topics?.length) return { topics: 0, articles: 0 };

  for (const t of topics) {
    if (t.user_id !== userId) {
      return { error: "topic_user_mismatch" };
    }
  }

  const { error: delError } = await supabase
    .from("articles")
    .delete()
    .eq("user_id", userId);

  if (delError) return { error: delError.message };

  const rows: {
    user_id: string;
    topic_id: string;
    title: string;
    summary: string;
    source_url: string;
    published_at: string;
  }[] = [];

  for (const t of topics) {
    const batch = generateMockArticlesForTopic(t.id, t.label);
    for (const a of batch) {
      rows.push({
        user_id: userId,
        topic_id: a.topic_id,
        title: a.title,
        summary: a.summary,
        source_url: a.source_url,
        published_at: a.published_at,
      });
    }
  }

  const { error: insError } = await supabase.from("articles").insert(rows);
  if (insError) return { error: insError.message };

  return { topics: topics.length, articles: rows.length };
}
