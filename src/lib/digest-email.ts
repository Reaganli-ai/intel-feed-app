import type { SupabaseClient } from "@supabase/supabase-js";
import { Resend } from "resend";

type ArticleRow = {
  title: string;
  summary: string;
  source_url: string;
  topics: { label: string } | { label: string }[] | null;
};

function topicLabel(topics: ArticleRow["topics"]): string {
  if (!topics) return "General";
  const row = Array.isArray(topics) ? topics[0] : topics;
  return row?.label ?? "General";
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildDigestHtml(rows: ArticleRow[]): string {
  const byTopic = new Map<string, ArticleRow[]>();
  for (const r of rows) {
    const label = topicLabel(r.topics);
    if (!byTopic.has(label)) byTopic.set(label, []);
    byTopic.get(label)!.push(r);
  }

  const sections: string[] = [];
  for (const [label, items] of byTopic) {
    const lis = items
      .map((a) => {
        let href = "#";
        try {
          href = new URL(a.source_url).href;
        } catch {
          /* keep # */
        }
        return `<li><strong>${escapeHtml(a.title)}</strong><br/>${escapeHtml(a.summary)}<br/><a href="${escapeHtml(href)}">Source</a></li>`;
      })
      .join("");
    sections.push(`<h2>${escapeHtml(label)}</h2><ul>${lis}</ul>`);
  }

  return `<!DOCTYPE html><html><body style="font-family:system-ui,sans-serif;line-height:1.5;max-width:640px">
<h1>Intel Feed — daily brief</h1>
<p>Your latest mock run summary (replace with real agent output when ready).</p>
${sections.join("")}
</body></html>`;
}

async function logEmailResult(
  supabase: SupabaseClient,
  userId: string,
  status: "sent" | "failed",
): Promise<void> {
  const { error } = await supabase.from("email_logs").insert({
    user_id: userId,
    status,
  });
  if (error) console.error("[email_logs]", error.message);
}

/**
 * Sends a simple HTML digest to the user's email and records email_logs.
 * Never throws: failures are logged and recorded as failed.
 * Returns skipped when Resend is not configured, digest is disabled, or there is nothing to send.
 */
export async function trySendDigestEmail(
  supabase: SupabaseClient,
  userId: string,
  toEmail: string,
): Promise<"sent" | "failed" | "skipped"> {
  if (!process.env.RESEND_API_KEY?.trim()) {
    return "skipped";
  }

  const from = process.env.RESEND_FROM_EMAIL?.trim();
  if (!from) {
    console.warn("[digest-email] RESEND_FROM_EMAIL is not set");
    return "skipped";
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("email_digest_enabled")
    .eq("id", userId)
    .maybeSingle();

  if (profileError) {
    console.error("[digest-email] profile read", profileError.message);
    return "skipped";
  }

  if (profile && profile.email_digest_enabled === false) {
    return "skipped";
  }

  const { data: rows, error: artError } = await supabase
    .from("articles")
    .select("title, summary, source_url, topics ( label )")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (artError) {
    console.error("[digest-email] articles read", artError.message);
    return "skipped";
  }

  const list = (rows ?? []) as ArticleRow[];
  if (list.length === 0) {
    return "skipped";
  }

  const html = buildDigestHtml(list);

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error: sendError } = await resend.emails.send({
      from,
      to: toEmail,
      subject: "Intel Feed — daily brief",
      html,
    });

    if (sendError) {
      console.error("[digest-email] Resend:", sendError.message);
      await logEmailResult(supabase, userId, "failed");
      return "failed";
    }

    await logEmailResult(supabase, userId, "sent");
    return "sent";
  } catch (e) {
    console.error("[digest-email]", e);
    await logEmailResult(supabase, userId, "failed");
    return "failed";
  }
}
