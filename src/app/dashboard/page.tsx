import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Welcome to IPL Fantasy 2026</h1>
      <p className="text-zinc-300">Signed in as {user.email}</p>

      <div className="grid gap-3 md:grid-cols-2">
        <Link className="rounded border border-zinc-700 p-4" href="/tournament">
          Tournament League
        </Link>
        <Link className="rounded border border-zinc-700 p-4" href="/daily/sample-match-id">
          Daily Match League
        </Link>
        <Link className="rounded border border-zinc-700 p-4" href="/auction/tournament-room-1">
          Tournament Auction
        </Link>
        <Link className="rounded border border-zinc-700 p-4" href="/auction/daily-room-1">
          Daily Auction
        </Link>
        <Link className="rounded border border-zinc-700 p-4" href="/leaderboards">
          Leaderboards
        </Link>
        <Link className="rounded border border-zinc-700 p-4" href="/admin">
          Admin Control Panel
        </Link>
      </div>
    </div>
  );
}
