import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { ensureUserProfile } from "@/lib/ensure-profile";
import { runIntelAgentForUser } from "@/lib/run-agent";
import { trySendDigestEmail } from "@/lib/digest-email";

export async function POST() {
  const supabase = await createServerSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "database_not_configured" }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const profileOk = await ensureUserProfile(supabase, user.id);
  if ("error" in profileOk) {
    return NextResponse.json(
      { error: `profile: ${profileOk.error}` },
      { status: 500 },
    );
  }

  const result = await runIntelAgentForUser(supabase, user.id);
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 500 });
  }

  let email: "sent" | "failed" | "skipped" = "skipped";
  if (result.articles > 0 && user.email) {
    email = await trySendDigestEmail(supabase, user.id, user.email);
  }

  return NextResponse.json({ ...result, email });
}
