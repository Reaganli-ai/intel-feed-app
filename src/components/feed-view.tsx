"use client";

import { useRouter } from "next/navigation";
import { useState, useMemo, useEffect } from "react";
import { useLocale } from "@/components/locale-provider";
import type { ArticleWithTopic } from "@/lib/types";

function formatPublishedAt(
  iso: string | null,
  locale: "en" | "zh",
  t: (k: string) => string,
): string {
  if (!iso) return "—";
  const d = new Date(iso);
  const diffH = Math.round((Date.now() - d.getTime()) / 3600000);
  if (diffH < 24) {
    if (diffH <= 1) return t("timeWithinHour");
    return diffH + t("timeHoursAgo");
  }
  return d.toLocaleDateString(locale === "zh" ? "zh-CN" : "en-US", {
    month: "short",
    day: "numeric",
  });
}

type Banner =
  | { kind: "error"; text: string }
  | { kind: "success"; text: string }
  | { kind: "info"; text: string }
  | null;

export function FeedView({
  articles,
  topicCount,
}: {
  articles: ArticleWithTopic[];
  topicCount: number;
}) {
  const { t, locale } = useLocale();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<Banner>(null);

  useEffect(() => {
    if (!banner || banner.kind !== "success") return;
    const tmr = window.setTimeout(() => setBanner(null), 8000);
    return () => window.clearTimeout(tmr);
  }, [banner]);

  const grouped = useMemo(() => {
    const map = new Map<
      string,
      { label: string; items: ArticleWithTopic[] }
    >();
    for (const a of articles) {
      const tid = a.topic_id ?? "_";
      const rel = Array.isArray(a.topics) ? a.topics[0] : a.topics;
      const label = rel?.label ?? t("feedTopicUnknown");
      if (!map.has(tid)) map.set(tid, { label, items: [] });
      map.get(tid)!.items.push(a);
    }
    return Array.from(map.entries());
  }, [articles, t]);

  async function onRefresh() {
    setBusy(true);
    setBanner(null);
    try {
      const res = await fetch("/api/agent/run", { method: "POST" });
      let body: {
        error?: string;
        email?: string;
        articles?: number;
      } = {};
      try {
        body = await res.json();
      } catch {
        body = {};
      }

      if (!res.ok) {
        setBanner({
          kind: "error",
          text: `${t("feedRefreshFailed")} ${body.error ?? res.statusText}`,
        });
        return;
      }

      router.refresh();

      if (body.email === "sent") {
        setBanner({ kind: "success", text: t("feedDigestSent") });
      } else if (body.email === "failed") {
        setBanner({ kind: "info", text: t("feedDigestFailed") });
      } else if (body.articles && body.articles > 0) {
        setBanner({ kind: "info", text: t("feedDigestSkipped") });
      }
    } catch (e) {
      setBanner({
        kind: "error",
        text: `${t("feedRefreshFailed")} ${e instanceof Error ? e.message : "network"}`,
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      {banner ? (
        <div
          role="status"
          className={`mb-6 rounded-lg border px-4 py-3 text-sm ${
            banner.kind === "error"
              ? "border-red-200 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950/40 dark:text-red-100"
              : banner.kind === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100"
                : "border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100"
          }`}
        >
          {banner.text}
        </div>
      ) : null}

      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-sky-950 dark:text-sky-50">
            {t("feedTitle")}
          </h1>
          <span className="mt-2 inline-block rounded bg-sky-100 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide text-sky-900 dark:bg-sky-950 dark:text-sky-200">
            {t("feedBadge")}
          </span>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={busy}
          className="inline-flex items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-800 hover:border-sky-800 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-sky-500"
        >
          {busy ? t("feedRefreshing") : t("feedRefresh")}
        </button>
      </div>

      {grouped.length === 0 ? (
        <p className="rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-8 text-center text-zinc-600 dark:border-zinc-600 dark:bg-zinc-900/50 dark:text-zinc-400">
          {topicCount === 0 ? t("feedEmptyTopics") : t("feedEmptyArticles")}
        </p>
      ) : null}

      {grouped.map(([tid, { label, items }]) => (
        <section key={tid} className="mb-10">
          <h2 className="mb-4 border-b border-zinc-200 pb-2 font-serif text-xl font-semibold text-sky-900 dark:border-zinc-700 dark:text-sky-100">
            {label}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {items.map((a) => (
              <article
                key={a.id}
                className="flex flex-col rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950"
              >
                <p className="text-[0.7rem] font-medium uppercase tracking-wide text-zinc-500">
                  {formatPublishedAt(a.published_at, locale, t)}
                </p>
                <h3 className="mt-2 font-serif text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                  {a.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {a.summary}
                </p>
                <a
                  href={a.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 text-sm font-semibold text-sky-800 hover:underline dark:text-sky-300"
                >
                  {t("feedOpenSource")}
                </a>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
