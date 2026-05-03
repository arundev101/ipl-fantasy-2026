import Link from "next/link";

export default function HomePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">IPL 2026 Fantasy Web App</h1>
      <p className="text-zinc-300">
        Build your tournament squad, set daily XI, bid in auctions, and track live
        leaderboards.
      </p>

      <div className="flex gap-3">
        <Link className="rounded bg-indigo-600 px-4 py-2 font-medium" href="/login">
          Login
        </Link>
        <Link
          className="rounded border border-zinc-700 px-4 py-2 font-medium text-zinc-100"
          href="/signup"
        >
          Sign Up
        </Link>
      </div>
    </div>
  );
}
