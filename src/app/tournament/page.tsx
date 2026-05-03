import { redirect } from "next/navigation";
import SquadBuilder from "@/components/SquadBuilder";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function TournamentPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: players } = await supabase
    .from("players")
    .select("id, name, role, teams(short_code)")
    .eq("active", true)
    .order("name", { ascending: true });

  const normalizedPlayers =
    players?.map((p) => ({
      id: p.id,
      name: p.name,
      role: p.role,
      team: (p.teams as { short_code: string } | null)?.short_code ?? "NA"
    })) ?? [];

  return (
    <SquadBuilder
      maxPlayers={15}
      players={normalizedPlayers}
      submitUrl="/api/squads/tournament"
      title="Tournament Squad (15 players)"
    />
  );
}
