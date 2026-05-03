import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function LeaderboardsPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: rows } = await supabase
    .from("leaderboards")
    .select("board_type, match_id, user_id, points, rank, updated_at")
    .order("points", { ascending: false })
    .limit(100);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Leaderboards</h1>
      <div className="overflow-x-auto rounded border border-zinc-800">
        <table className="min-w-full text-sm">
          <thead className="bg-zinc-900 text-zinc-300">
            <tr>
              <th className="px-3 py-2 text-left">Type</th>
              <th className="px-3 py-2 text-left">User</th>
              <th className="px-3 py-2 text-left">Points</th>
              <th className="px-3 py-2 text-left">Rank</th>
            </tr>
          </thead>
          <tbody>
            {rows?.map((row, i) => (
              <tr key={`${row.user_id}-${row.match_id ?? "season"}-${i}`} className="border-t border-zinc-800">
                <td className="px-3 py-2">{row.board_type}</td>
                <td className="px-3 py-2">{row.user_id}</td>
                <td className="px-3 py-2">{row.points}</td>
                <td className="px-3 py-2">{row.rank ?? "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
