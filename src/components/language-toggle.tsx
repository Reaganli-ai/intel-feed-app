"use client";

import { useLocale } from "@/components/locale-provider";

export function LanguageToggle() {
  const { locale, setLocale, t } = useLocale();
  const nextIsZh = locale === "en";
  return (
    <button
      type="button"
      onClick={() => setLocale(nextIsZh ? "zh" : "en")}
      className="rounded-md border border-zinc-200 bg-white px-2 py-1 text-xs text-zinc-600 hover:border-sky-800 hover:text-sky-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-sky-500"
      aria-label={nextIsZh ? t("ariaLangToZh") : t("ariaLangToEn")}
    >
      {nextIsZh ? t("langToZh") : t("langToEn")}
    </button>
  );
}
