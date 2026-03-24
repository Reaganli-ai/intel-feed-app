import { NextResponse } from "next/server";
import { createServiceSupabase } from "@/lib/supabase/admin";
import { runIntelAgentForUser } from "@/lib/run-agent";
import { trySendDigestEmail } from "@/lib/digest-email";

function isAuthorizedCron(request: Request): boolean {
  const vercelCron = request.headers.get("x-vercel-cron");
  if (vercelCron === "1") return true;
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const auth = request.headers.get("authorization");
  return auth === `Bearer ${secret}`;
}

type CronRow = {
  userId: string;
  ok: boolean;
  detail?: string;
  email?: "sent" | "failed" | "skipped";
};

/**
 * Vercel Cron hits this route daily. Uses the service role to refresh every profile.
 */
export async function GET(request: Request) {
  if (!isAuthorizedCron(request)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const admin = createServiceSupabase();
  if (!admin) {
    return NextResponse.json(
      { error: "service_role_not_configured" },
      { status: 503 },
    );
  }

  const { data: profiles, error } = await admin.from("profiles").select("id");
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const results: CronRow[] = [];

  for (const p of profiles ?? []) {
    const r = await runIntelAgentForUser(admin, p.id);
    if ("error" in r) {
      results.push({ userId: p.id, ok: false, detail: r.error, email: "skipped" });
      continue;
    }

    let email: "sent" | "failed" | "skipped" = "skipped";
    const { data: authData, error: authErr } =
      await admin.auth.admin.getUserById(p.id);
    if (authErr) {
      console.error("[cron] getUserById", p.id, authErr.message);
    } else {
      const addr = authData.user?.email ?? null;
      if (addr && r.articles > 0) {
        email = await trySendDigestEmail(admin, p.id, addr);
      }
    }

    results.push({
      userId: p.id,
      ok: true,
      detail: `${r.articles} articles`,
      email,
    });
  }

  return NextResponse.json({ processed: results.length, results });
}
