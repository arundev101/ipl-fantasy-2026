import { NextRequest, NextResponse } from "next/server";
import { logApi, requestIdFromHeaders } from "@/lib/observability/request-log";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isUuid, toSafePositiveBid } from "@/lib/validation/api";

type Body = {
  auctionId: string;
  playerId: string;
  bidAmount: number;
};

export async function POST(req: NextRequest) {
  const requestId = requestIdFromHeaders(req);
  const supabase = await createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) {
    logApi("warn", "auction_bid_unauthorized", { requestId });
    return NextResponse.json({ error: "Unauthorized", requestId }, { status: 401 });
  }

  const body = (await req.json()) as Body;
  const safeBid = toSafePositiveBid(body.bidAmount);
  if (!isUuid(body.auctionId) || !isUuid(body.playerId) || safeBid === null) {
    logApi("warn", "auction_bid_invalid_payload", { requestId, userId: user.id });
    return NextResponse.json({ error: "Invalid request payload", requestId }, { status: 400 });
  }

  const { error } = await supabase.rpc("place_bid", {
    p_auction_id: body.auctionId,
    p_player_id: body.playerId,
    p_bid_amount: safeBid
  });

  if (error) {
    logApi("warn", "auction_bid_rejected", { requestId, userId: user.id, error: error.message });
    return NextResponse.json({ error: error.message, requestId }, { status: 400 });
  }
  logApi("info", "auction_bid_accepted", { requestId, userId: user.id, auctionId: body.auctionId });
  return NextResponse.json({ ok: true, requestId });
}
