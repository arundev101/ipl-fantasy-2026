import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const auctionId = req.nextUrl.searchParams.get("auctionId");
  if (!auctionId) return NextResponse.json({ error: "Missing auctionId" }, { status: 400 });

  const { data, error } = await supabase
    .from("auction_bids")
    .select("id, user_id, player_id, bid_amount, created_at, players(name)")
    .eq("auction_id", auctionId)
    .order("created_at", { ascending: false })
    .limit(30);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ bids: data });
}
