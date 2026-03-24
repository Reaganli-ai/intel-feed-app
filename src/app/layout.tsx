import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { LocaleProvider } from "@/components/locale-provider";
import { AppHeader } from "@/components/app-header";
import { createServerSupabase } from "@/lib/supabase/server";
import { ensureUserProfile } from "@/lib/ensure-profile";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Intel Feed",
  description: "Personalized intelligence brief — topics, feed, digest",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = await createServerSupabase();
  let email: string | null = null;
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      await ensureUserProfile(supabase, user.id);
      email = user.email ?? null;
    }
  }

  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full`}>
      <body className="min-h-full flex flex-col antialiased bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
        <LocaleProvider>
          <AppHeader email={email} hasSupabase={supabase != null} />
          <div className="flex-1">{children}</div>
        </LocaleProvider>
      </body>
    </html>
  );
}
