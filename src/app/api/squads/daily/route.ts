import { NextRequest, NextResponse } from "next/server";
import { logApi, requestIdFromHeaders } from "@/lib/observability/request-log";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { hasUniqueIds, isUuid } from "@/lib/validation/api";

type Body = {
  matchId: string;
  playerIds: string[];
  captainId: string;
  viceCaptainId: string;
};

export async function POST(req: NextRequest) {
  const requestId = requestIdFromHeaders(req);
  const supabase = await createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) {
    logApi("warn", "daily_squad_unauthorized", { requestId });
    return NextResponse.json({ error: "Unauthorized", requestId }, { status: 401 });
  }

  const body = (await req.json()) as Body;
  if (
    !isUuid(body.matchId) ||
    !Array.isArray(body.playerIds) ||
    !isUuid(body.captainId) ||
    !isUuid(body.viceCaptainId) ||
    !body.playerIds.every((id) => isUuid(id)) ||
    !hasUniqueIds(body.playerIds)
  ) {
    logApi("warn", "daily_squad_invalid_payload", { requestId, userId: user.id });
    return NextResponse.json({ error: "Invalid request payload", requestId }, { status: 400 });
  }

  const { error } = await supabase.rpc("submit_daily_squad", {
    p_match_id: body.matchId,
    p_player_ids: body.playerIds,
    p_captain_id: body.captainId,
    p_vice_captain_id: body.viceCaptainId
  });

  if (error) {
    logApi("warn", "daily_squad_rejected", { requestId, userId: user.id, error: error.message });
    return NextResponse.json({ error: error.message, requestId }, { status: 400 });
  }
  logApi("info", "daily_squad_saved", { requestId, userId: user.id, matchId: body.matchId });
  return NextResponse.json({ ok: true, requestId });
}
