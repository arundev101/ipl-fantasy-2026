import { redirect } from "next/navigation";
import AdminPanel from "@/components/AdminPanel";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function AdminPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") redirect("/dashboard");

  const { data: matches } = await supabase
    .from("matches")
    .select("id, starts_at")
    .order("starts_at", { ascending: true });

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
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Admin Control Panel</h1>
      <p className="text-zinc-300">
        Enter match stats and trigger leaderboard recompute from this page.
      </p>
      <AdminPanel matches={matches ?? []} players={normalizedPlayers} />
    </div>
  );
}
