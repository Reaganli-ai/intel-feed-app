import { cookies } from "next/headers";
import type { Locale } from "@/lib/strings";

export async function getLocaleFromCookies(): Promise<Locale> {
  const cookieStore = await cookies();
  return cookieStore.get("intel_feed_locale_v1")?.value === "zh"
    ? "zh"
    : "en";
}
