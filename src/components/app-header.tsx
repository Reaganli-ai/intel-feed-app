"use client";

import Link from "next/link";
import { LanguageToggle } from "@/components/language-toggle";
import { useLocale } from "@/components/locale-provider";

type Props = {
  email: string | null;
  hasSupabase: boolean;
};

export function AppHeader({ email, hasSupabase }: Props) {
  const { t } = useLocale();

  return (
    <header className="sticky top-0 z-20 border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex flex-wrap items-center gap-6">
          <Link
            href="/"
            className="font-semibold tracking-tight text-sky-950 dark:text-sky-100"
          >
            Intel Feed
          </Link>
          {hasSupabase ? (
            <nav className="flex flex-wrap gap-4 text-sm text-zinc-600 dark:text-zinc-400">
              <Link className="hover:text-sky-900 dark:hover:text-sky-200" href="/">
                {t("navMyFeed")}
              </Link>
              <Link
                className="hover:text-sky-900 dark:hover:text-sky-200"
                href="/onboarding"
              >
                {t("navOnboarding")}
              </Link>
            </nav>
          ) : null}
        </div>
        <div className="flex items-center gap-3">
          <LanguageToggle />
          {hasSupabase ? (
            email ? (
              <form action="/auth/signout" method="post">
                <button
                  type="submit"
                  className="text-sm text-zinc-600 hover:text-sky-900 dark:text-zinc-400 dark:hover:text-sky-200"
                >
                  {t("navLogout")}
                </button>
              </form>
            ) : (
              <Link
                href="/login"
                className="text-sm text-zinc-600 hover:text-sky-900 dark:text-zinc-400 dark:hover:text-sky-200"
              >
                {t("navLogin")}
              </Link>
            )
          ) : null}
        </div>
      </div>
    </header>
  );
}
