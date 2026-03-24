import { getLocaleFromCookies } from "@/lib/locale-server";
import { translate } from "@/lib/strings";

export default async function Loading() {
  const locale = await getLocaleFromCookies();
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-24 text-sm text-zinc-500">
      <div
        className="h-8 w-8 animate-pulse rounded-full bg-sky-200 dark:bg-sky-900"
        aria-hidden
      />
      <p>{translate(locale, "pageLoading")}</p>
    </div>
  );
}
