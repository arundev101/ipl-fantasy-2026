import { redirect } from "next/navigation";
import MatchCountdown from "@/components/MatchCountdown";
import SquadBuilder from "@/components/SquadBuilder";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type Props = {
  params: Promise<{ matchId: string }>;
};

export default async function DailyMatchPage({ params }: Props) {
  const { matchId } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: match } = await supabase
    .from("matches")
    .select("team_a_id, team_b_id, starts_at")
    .eq("id", matchId)
    .single();

  let playersQuery = supabase
    .from("players")
    .select("id, name, role, team_id, teams(short_code)")
    .eq("active", true);

  if (match) {
    playersQuery = playersQuery.in("team_id", [match.team_a_id, match.team_b_id]);
  }

  const { data: players } = await playersQuery.order("name", { ascending: true });

  const normalizedPlayers =
    players?.map((p) => ({
      id: p.id,
      name: p.name,
      role: p.role,
      team: (p.teams as { short_code: string } | null)?.short_code ?? "NA"
    })) ?? [];

  return (
    <div className="space-y-4">
      {match?.starts_at ? <MatchCountdown startsAt={match.starts_at} /> : null}
      <SquadBuilder
        matchId={matchId}
        maxPlayers={11}
        players={normalizedPlayers}
        submitUrl="/api/squads/daily"
        title="Daily Match Squad (11 players)"
      />
    </div>
  );
}
