import { NextResponse } from "next/server";
import { writeAdminAuditLog } from "@/lib/admin/audit";
import { logApi } from "@/lib/observability/request-log";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST() {
  const requestId = crypto.randomUUID();
  const supabase = await createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    logApi("warn", "leaderboard_recompute_unauthorized", { requestId });
    return NextResponse.json({ error: "Unauthorized", requestId }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (!profile || profile.role !== "admin") {
    logApi("warn", "leaderboard_recompute_forbidden", { requestId, userId: user.id });
    return NextResponse.json({ error: "Forbidden", requestId }, { status: 403 });
  }

  const admin = createSupabaseAdminClient();
  const { error } = await admin.rpc("recompute_leaderboards");
  if (error) {
    logApi("error", "leaderboard_recompute_failed", { requestId, userId: user.id, error: error.message });
    return NextResponse.json({ error: error.message, requestId }, { status: 500 });
  }

  await writeAdminAuditLog({
    adminUserId: user.id,
    action: "leaderboard_recompute",
    targetType: "leaderboards",
    payload: {}
  });

  logApi("info", "leaderboard_recompute_success", { requestId, userId: user.id });
  return NextResponse.json({ ok: true, requestId });
}
