"use client";

import { useState } from "react";
import { createBrowserSupabase } from "@/lib/supabase/client";
import { useLocale } from "@/components/locale-provider";

export function LoginForm() {
  const { t } = useLocale();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const supabase = createBrowserSupabase();

  async function onSignIn(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setPending(true);
    setMessage(null);
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setPending(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    window.location.href = "/";
  }

  async function onSignUp(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setPending(true);
    setMessage(null);
    const origin = window.location.origin;
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${origin}/auth/callback` },
    });
    setPending(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    setMessage("Check your email to confirm, or sign in if the account already exists.");
  }

  async function onMagicLink(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setPending(true);
    setMessage(null);
    const origin = window.location.origin;
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${origin}/auth/callback` },
    });
    setPending(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    setMessage(t("loginMagicSent"));
  }

  if (!supabase) {
    return (
      <div>
        <h1 className="font-serif text-2xl font-semibold text-sky-950 dark:text-sky-50">
          {t("loginTitle")}
        </h1>
        <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
          {t("setupBody")}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-2xl font-semibold text-sky-950 dark:text-sky-50">
        {t("loginTitle")}
      </h1>
      <form onSubmit={onSignIn} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            {t("loginEmail")}
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            {t("loginPassword")}
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-sky-900 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-50 dark:bg-sky-700 dark:hover:bg-sky-600"
          >
            {t("loginSignIn")}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={onSignUp}
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-600 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            {t("loginSignUp")}
          </button>
        </div>
      </form>
      <form onSubmit={onMagicLink} className="border-t border-zinc-200 pt-6 dark:border-zinc-700">
        <button
          type="submit"
          disabled={pending || !email}
          className="text-sm font-semibold text-sky-800 hover:underline disabled:opacity-50 dark:text-sky-300"
        >
          {t("loginMagic")}
        </button>
      </form>
      {message ? (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">{message}</p>
      ) : null}
    </div>
  );
}
