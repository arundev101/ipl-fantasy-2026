"use client";

import { FormEvent, useMemo, useState } from "react";

type Match = {
  id: string;
  starts_at: string;
};

type Player = {
  id: string;
  name: string;
  role: "WK" | "BAT" | "AR" | "BOWL";
  team: string;
};

type Props = {
  matches: Match[];
  players: Player[];
};

export default function AdminPanel({ matches, players }: Props) {
  const [matchId, setMatchId] = useState(matches[0]?.id ?? "");
  const [playerId, setPlayerId] = useState(players[0]?.id ?? "");
  const [runs, setRuns] = useState(0);
  const [wickets, setWickets] = useState(0);
  const [stumpings, setStumpings] = useState(0);
  const [maidens, setMaidens] = useState(0);
  const [message, setMessage] = useState("");

  const selectedPlayerLabel = useMemo(
    () => players.find((p) => p.id === playerId)?.name ?? "Select Player",
    [playerId, players]
  );

  async function onSubmitResult(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    const res = await fetch("/api/admin/results", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ matchId, playerId, runs, wickets, stumpings, maidens })
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    setMessage(data.ok ? "Player result saved." : data.error ?? "Failed to save result");
  }

  async function onRecomputeLeaderboard() {
    setMessage("");
    const res = await fetch("/api/leaderboard/recompute", { method: "POST" });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    setMessage(data.ok ? "Leaderboard recomputed." : data.error ?? "Failed to recompute");
  }

  return (
    <div className="space-y-6">
      <div className="rounded border border-zinc-800 p-4">
        <h2 className="mb-3 text-lg font-semibold">Enter Player Match Stats</h2>
        <form className="grid gap-3 md:grid-cols-2" onSubmit={onSubmitResult}>
          <select
            className="rounded border border-zinc-700 bg-zinc-900 px-3 py-2"
            onChange={(e) => setMatchId(e.target.value)}
            required
            value={matchId}
          >
            <option value="">Select Match</option>
            {matches.map((m) => (
              <option key={m.id} value={m.id}>
                {m.id.slice(0, 8)} | {new Date(m.starts_at).toLocaleString()}
              </option>
            ))}
          </select>

          <select
            className="rounded border border-zinc-700 bg-zinc-900 px-3 py-2"
            onChange={(e) => setPlayerId(e.target.value)}
            required
            value={playerId}
          >
            <option value="">{selectedPlayerLabel}</option>
            {players.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.role}) - {p.team}
              </option>
            ))}
          </select>

          <input
            className="rounded border border-zinc-700 bg-zinc-900 px-3 py-2"
            min={0}
            onChange={(e) => setRuns(Number(e.target.value))}
            placeholder="Runs"
            type="number"
            value={runs}
          />
          <input
            className="rounded border border-zinc-700 bg-zinc-900 px-3 py-2"
            min={0}
            onChange={(e) => setWickets(Number(e.target.value))}
            placeholder="Wickets"
            type="number"
            value={wickets}
          />
          <input
            className="rounded border border-zinc-700 bg-zinc-900 px-3 py-2"
            min={0}
            onChange={(e) => setStumpings(Number(e.target.value))}
            placeholder="Stumpings"
            type="number"
            value={stumpings}
          />
          <input
            className="rounded border border-zinc-700 bg-zinc-900 px-3 py-2"
            min={0}
            onChange={(e) => setMaidens(Number(e.target.value))}
            placeholder="Maidens"
            type="number"
            value={maidens}
          />

          <button className="rounded bg-indigo-600 px-4 py-2 font-medium" type="submit">
            Save Result
          </button>
        </form>
      </div>

      <div className="rounded border border-zinc-800 p-4">
        <h2 className="mb-3 text-lg font-semibold">Recompute Leaderboards</h2>
        <button
          className="rounded bg-emerald-600 px-4 py-2 font-medium"
          onClick={onRecomputeLeaderboard}
          type="button"
        >
          Recompute Now
        </button>
      </div>

      {message ? <p className="text-sm text-zinc-300">{message}</p> : null}
    </div>
  );
}
