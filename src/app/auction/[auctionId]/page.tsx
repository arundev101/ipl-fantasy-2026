"use client";

import { FormEvent, use, useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type Props = {
  params: Promise<{ auctionId: string }>;
};

export default function AuctionRoomPage({ params }: Props) {
  const { auctionId } = use(params);
  const [playerId, setPlayerId] = useState("");
  const [bidAmount, setBidAmount] = useState("1");
  const [message, setMessage] = useState("");
  const [players, setPlayers] = useState<Array<{ id: string; name: string }>>([]);
  const [bids, setBids] = useState<
    Array<{
      id: string;
      user_id: string;
      player_id: string;
      bid_amount: number;
      created_at: string;
      players: { name: string } | null;
    }>
  >([]);

  async function loadBids() {
    const res = await fetch(`/api/auction/live?auctionId=${auctionId}`);
    const data = (await res.json()) as {
      bids?: Array<{
        id: string;
        user_id: string;
        player_id: string;
        bid_amount: number;
        created_at: string;
        players: { name: string } | null;
      }>;
    };
    setBids(data.bids ?? []);
  }

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();

    void supabase
      .from("players")
      .select("id, name")
      .eq("active", true)
      .order("name", { ascending: true })
      .then(({ data }) => setPlayers(data ?? []));

    void loadBids();
    const channel = supabase
      .channel(`auction-bids-${auctionId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "auction_bids",
          filter: `auction_id=eq.${auctionId}`
        },
        () => {
          void loadBids();
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [auctionId]);

  const topBids = useMemo(() => bids.slice(0, 10), [bids]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    const res = await fetch("/api/auction/bid", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        auctionId,
        playerId,
        bidAmount: Number(bidAmount)
      })
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    setMessage(data.ok ? "Bid placed." : data.error ?? "Bid failed");
    if (data.ok) void loadBids();
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Auction Room: {auctionId}</h1>
      <p className="text-zinc-300">
        Realtime bidding UI will subscribe to Supabase channel events for this auction.
      </p>
      <form className="space-y-3" onSubmit={onSubmit}>
        <select
          className="w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2"
          onChange={(e) => setPlayerId(e.target.value)}
          required
          value={playerId}
        >
          <option value="">Select Player</option>
          {players.map((player) => (
            <option key={player.id} value={player.id}>
              {player.name}
            </option>
          ))}
        </select>
        <input
          className="w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2"
          min="0.5"
          onChange={(e) => setBidAmount(e.target.value)}
          required
          step="0.5"
          type="number"
          value={bidAmount}
        />
        <button className="rounded bg-indigo-600 px-4 py-2 font-medium" type="submit">
          Place Bid
        </button>
      </form>
      {message ? <p className="text-sm text-zinc-300">{message}</p> : null}
      <div className="rounded border border-zinc-800">
        <div className="border-b border-zinc-800 px-3 py-2 text-sm font-medium">Live Bids</div>
        <div className="max-h-64 overflow-auto">
          {topBids.map((bid) => (
            <div className="border-b border-zinc-900 px-3 py-2 text-sm" key={bid.id}>
              <span className="text-zinc-200">{bid.players?.name ?? bid.player_id}</span>{" "}
              <span className="text-zinc-400">- {bid.bid_amount}</span>{" "}
              <span className="text-zinc-500">by {bid.user_id.slice(0, 8)}</span>
            </div>
          ))}
          {topBids.length === 0 ? (
            <div className="px-3 py-2 text-sm text-zinc-500">No bids yet.</div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
