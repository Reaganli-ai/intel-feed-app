"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { addTopic, deleteTopic } from "@/app/actions/topics";
import { useLocale } from "@/components/locale-provider";
import type { TopicRow } from "@/lib/types";

function mapTopicError(
  res: { error?: string },
  t: (k: string) => string,
): string {
  if (!res?.error) return t("onboardingErrorSave");
  const code = res.error;
  if (code === "no_db") return t("errorNoDb");
  if (code === "auth") return t("errorAuth");
  if (code === "empty") return t("errorEmpty");
  return `${t("onboardingErrorSave")} ${code}`;
}

export function TopicOnboarding({ topics }: { topics: TopicRow[] }) {
  const { t } = useLocale();
  const router = useRouter();
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onAdd(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = label.trim();
    if (!trimmed) {
      setError(t("errorEmpty"));
      return;
    }
    setBusy(true);
    setError(null);
    const fd = new FormData();
    fd.set("label", trimmed);
    const res = await addTopic(fd);
    setBusy(false);
    if (res && "error" in res) {
      setError(mapTopicError(res, t));
      return;
    }
    setLabel("");
    router.refresh();
  }

  async function onDelete(id: string) {
    setBusy(true);
    setError(null);
    const fd = new FormData();
    fd.set("id", id);
    const res = await deleteTopic(fd);
    setBusy(false);
    if (res && "error" in res) {
      setError(
        res.error === "no_db"
          ? t("errorNoDb")
          : res.error === "auth"
            ? t("errorAuth")
            : `${t("onboardingErrorDelete")} (${res.error})`,
      );
      return;
    }
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <h1 className="font-serif text-2xl font-semibold text-sky-950 dark:text-sky-50">
        {t("onboardingTitle")}
      </h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        {t("onboardingHint")}
      </p>

      {error ? (
        <div
          role="alert"
          className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 dark:border-red-900 dark:bg-red-950/40 dark:text-red-100"
        >
          {error}
        </div>
      ) : null}

      <form onSubmit={onAdd} className="mt-8 flex gap-2">
        <input
          name="label"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder={t("onboardingPlaceholder")}
          disabled={busy}
          className="min-w-0 flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 disabled:opacity-60 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
        />
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-sky-900 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-50 dark:bg-sky-700"
        >
          {busy ? t("onboardingSaving") : t("onboardingAdd")}
        </button>
      </form>
      {topics.length === 0 ? (
        <p className="mt-8 text-center text-sm text-zinc-500">{t("onboardingEmpty")}</p>
      ) : (
        <ul className="mt-8 space-y-2">
          {topics.map((row) => (
            <li
              key={row.id}
              className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950"
            >
              <span className="font-medium text-zinc-900 dark:text-zinc-100">
                {row.label}
              </span>
              <button
                type="button"
                disabled={busy}
                onClick={() => onDelete(row.id)}
                className="text-sm font-semibold text-red-700 hover:underline disabled:opacity-50 dark:text-red-400"
              >
                {t("onboardingDelete")}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
