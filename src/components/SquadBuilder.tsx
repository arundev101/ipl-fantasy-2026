"use client";

import { FormEvent, useMemo, useState } from "react";

type Player = {
  id: string;
  name: string;
  role: "WK" | "BAT" | "AR" | "BOWL";
  team: string;
};

type Props = {
  title: string;
  maxPlayers: number;
  submitUrl: string;
  matchId?: string;
  players: Player[];
};

export default function SquadBuilder({ title, maxPlayers, submitUrl, matchId, players }: Props) {
  const [selected, setSelected] = useState<string[]>([]);
  const [captainId, setCaptainId] = useState("");
  const [viceCaptainId, setViceCaptainId] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | "WK" | "BAT" | "AR" | "BOWL">("ALL");
  const [teamFilter, setTeamFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState<"name" | "role" | "team">("name");

  const selectedPlayers = useMemo(
    () => players.filter((p) => selected.includes(p.id)),
    [players, selected]
  );

  const uniqueTeams = useMemo(
    () => ["ALL", ...Array.from(new Set(players.map((p) => p.team))).sort()],
    [players]
  );

  const filteredPlayers = useMemo(() => {
    const q = search.trim().toLowerCase();
    const result = players.filter((p) => {
      const searchOk = !q || p.name.toLowerCase().includes(q) || p.team.toLowerCase().includes(q);
      const roleOk = roleFilter === "ALL" || p.role === roleFilter;
      const teamOk = teamFilter === "ALL" || p.team === teamFilter;
      return searchOk && roleOk && teamOk;
    });

    return result.sort((a, b) => {
      if (sortBy === "role") return a.role.localeCompare(b.role) || a.name.localeCompare(b.name);
      if (sortBy === "team") return a.team.localeCompare(b.team) || a.name.localeCompare(b.name);
      return a.name.localeCompare(b.name);
    });
  }, [players, roleFilter, search, sortBy, teamFilter]);

  const roleCount = useMemo(() => {
    return selectedPlayers.reduce(
      (acc, p) => ({ ...acc, [p.role]: acc[p.role] + 1 }),
      { WK: 0, BAT: 0, AR: 0, BOWL: 0 }
    );
  }, [selectedPlayers]);

  function togglePlayer(playerId: string) {
    setMessage("");
    setSelected((prev) => {
      if (prev.includes(playerId)) return prev.filter((id) => id !== playerId);
      if (prev.length >= maxPlayers) return prev;
      return [...prev, playerId];
    });
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const payload: Record<string, unknown> = {
      playerIds: selected,
      captainId,
      viceCaptainId
    };
    if (matchId) payload.matchId = matchId;

    const res = await fetch(submitUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    setMessage(data.ok ? "Squad saved successfully." : data.error ?? "Failed to save squad");
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="text-sm text-zinc-400">
        Selected: {selected.length}/{maxPlayers} | WK: {roleCount.WK}, BAT: {roleCount.BAT}, AR:{" "}
        {roleCount.AR}, BOWL: {roleCount.BOWL}
      </p>

      <form className="space-y-4" onSubmit={onSubmit}>
        <div className="grid gap-2 md:grid-cols-4">
          <input
            className="rounded border border-zinc-700 bg-zinc-900 px-3 py-2"
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search player or team"
            value={search}
          />
          <select
            className="rounded border border-zinc-700 bg-zinc-900 px-3 py-2"
            onChange={(e) =>
              setRoleFilter(e.target.value as "ALL" | "WK" | "BAT" | "AR" | "BOWL")
            }
            value={roleFilter}
          >
            <option value="ALL">All Roles</option>
            <option value="WK">WK</option>
            <option value="BAT">BAT</option>
            <option value="AR">AR</option>
            <option value="BOWL">BOWL</option>
          </select>
          <select
            className="rounded border border-zinc-700 bg-zinc-900 px-3 py-2"
            onChange={(e) => setTeamFilter(e.target.value)}
            value={teamFilter}
          >
            {uniqueTeams.map((team) => (
              <option key={team} value={team}>
                {team === "ALL" ? "All Teams" : team}
              </option>
            ))}
          </select>
          <select
            className="rounded border border-zinc-700 bg-zinc-900 px-3 py-2"
            onChange={(e) => setSortBy(e.target.value as "name" | "role" | "team")}
            value={sortBy}
          >
            <option value="name">Sort: Name</option>
            <option value="role">Sort: Role</option>
            <option value="team">Sort: Team</option>
          </select>
        </div>

        <div className="max-h-80 space-y-2 overflow-auto rounded border border-zinc-800 p-3">
          {filteredPlayers.map((player) => (
            <label
              className="flex cursor-pointer items-center justify-between rounded border border-zinc-800 bg-zinc-900/50 px-3 py-2"
              key={player.id}
            >
              <span className="text-sm">
                <span className="font-medium">{player.name}</span>{" "}
                <span className="rounded border border-zinc-700 px-2 py-0.5 text-xs text-zinc-300">
                  {player.role}
                </span>{" "}
                <span className="rounded border border-zinc-700 px-2 py-0.5 text-xs text-zinc-300">
                  {player.team}
                </span>
              </span>
              <input
                checked={selected.includes(player.id)}
                onChange={() => togglePlayer(player.id)}
                type="checkbox"
              />
            </label>
          ))}
        </div>

        <select
          className="w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2"
          onChange={(e) => setCaptainId(e.target.value)}
          required
          value={captainId}
        >
          <option value="">Select Captain</option>
          {selectedPlayers.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <select
          className="w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2"
          onChange={(e) => setViceCaptainId(e.target.value)}
          required
          value={viceCaptainId}
        >
          <option value="">Select Vice-Captain</option>
          {selectedPlayers.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <button className="rounded bg-indigo-600 px-4 py-2 font-medium" type="submit">
          Save Squad
        </button>
      </form>

      {message ? <p className="text-sm text-zinc-300">{message}</p> : null}
    </div>
  );
}
