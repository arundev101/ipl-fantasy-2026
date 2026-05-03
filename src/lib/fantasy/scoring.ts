import { MultiplierRole, PlayerMatchStat } from "@/lib/types/fantasy";

export function baseFantasyPoints(stat: PlayerMatchStat): number {
  return stat.runs * 1 + stat.wickets * 30 + stat.stumpings * 8 + stat.maidens * 12;
}

export function applyMultiplier(points: number, role: MultiplierRole): number {
  if (role === "captain") return points * 2;
  if (role === "viceCaptain") return points * 1.5;
  return points;
}

export function totalFantasyPoints(stat: PlayerMatchStat, role: MultiplierRole): number {
  return applyMultiplier(baseFantasyPoints(stat), role);
}
