import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { writeAdminAuditLog } from "@/lib/admin/audit";
import { logApi, requestIdFromHeaders } from "@/lib/observability/request-log";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { baseFantasyPoints } from "@/lib/fantasy/scoring";
import { isUuid, toSafeNonNegativeInt } from "@/lib/validation/api";

type ResultPayload = {
  matchId: string;
  playerId: string;
  runs: number;
  wickets: number;
  stumpings: number;
  maidens: number;
};

export async function POST(req: NextRequest) {
  const requestId = requestIdFromHeaders(req);
  const supabase = await createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) {
    logApi("warn", "admin_results_unauthorized", { requestId });
    return NextResponse.json({ error: "Unauthorized", requestId }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (!profile || profile.role !== "admin") {
    logApi("warn", "admin_results_forbidden", { requestId, userId: user.id });
    return NextResponse.json({ error: "Forbidden", requestId }, { status: 403 });
  }

  const body = (await req.json()) as ResultPayload;
  if (!isUuid(body.matchId) || !isUuid(body.playerId)) {
    logApi("warn", "admin_results_invalid_payload", { requestId, userId: user.id });
    return NextResponse.json({ error: "Invalid request payload", requestId }, { status: 400 });
  }
  const runs = toSafeNonNegativeInt(body.runs);
  const wickets = toSafeNonNegativeInt(body.wickets);
  const stumpings = toSafeNonNegativeInt(body.stumpings);
  const maidens = toSafeNonNegativeInt(body.maidens);
  if ([runs, wickets, stumpings, maidens].some((n) => n === null)) {
    logApi("warn", "admin_results_invalid_stats", { requestId, userId: user.id });
    return NextResponse.json(
      { error: "Stats must be non-negative integers", requestId },
      { status: 400 }
    );
  }

  const points = baseFantasyPoints({
    runs,
    wickets,
    stumpings,
    maidens
  });

  const adminClient = createSupabaseAdminClient();
  const { error } = await adminClient.from("player_match_points").upsert({
    match_id: body.matchId,
    player_id: body.playerId,
    runs,
    wickets,
    stumpings,
    maidens,
    base_points: points
  });

  if (error) {
    logApi("error", "admin_results_upsert_failed", { requestId, userId: user.id, error: error.message });
    return NextResponse.json({ error: error.message, requestId }, { status: 500 });
  }

  await writeAdminAuditLog({
    adminUserId: user.id,
    action: "result_upsert",
    targetType: "player_match_points",
    targetId: `${body.matchId}:${body.playerId}`,
    payload: { matchId: body.matchId, playerId: body.playerId, runs, wickets, stumpings, maidens, points }
  });

  logApi("info", "admin_results_upserted", { requestId, userId: user.id, matchId: body.matchId });
  return NextResponse.json({ ok: true, requestId });
}
