import { translate, type Locale } from "@/lib/strings";

export function SetupBanner({ locale }: { locale: Locale }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-6 text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
        <h1 className="font-serif text-xl font-semibold">
          {translate(locale, "setupTitle")}
        </h1>
        <p className="mt-3 text-sm leading-relaxed">
          {translate(locale, "setupBody")}
        </p>
      </div>
    </div>
  );
}
