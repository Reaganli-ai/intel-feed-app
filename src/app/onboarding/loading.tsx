import { getLocaleFromCookies } from "@/lib/locale-server";
import { translate } from "@/lib/strings";

export default async function OnboardingLoading() {
  const locale = await getLocaleFromCookies();
  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <div className="h-8 w-48 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="mt-4 h-4 w-full max-w-md animate-pulse rounded bg-zinc-100 dark:bg-zinc-900" />
      <div className="mt-8 flex items-center gap-2">
        <div className="h-10 flex-1 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
        <div className="h-10 w-20 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800" />
      </div>
      <p className="mt-8 text-center text-sm text-zinc-400">
        {translate(locale, "pageLoading")}
      </p>
    </div>
  );
}
