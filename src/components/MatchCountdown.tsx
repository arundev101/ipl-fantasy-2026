"use client";

import { useEffect, useMemo, useState } from "react";

type Props = {
  startsAt: string;
};

function formatRemaining(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return `${hours}h ${minutes}m ${seconds}s`;
}

export default function MatchCountdown({ startsAt }: Props) {
  const startsAtMs = useMemo(() => new Date(startsAt).getTime(), [startsAt]);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const remaining = startsAtMs - now;
  const locked = remaining <= 0;

  return (
    <div className="rounded border border-zinc-800 bg-zinc-900/40 p-3 text-sm">
      {locked ? (
        <span className="text-red-300">Lineup locked (match has started).</span>
      ) : (
        <span className="text-emerald-300">Lineup lock in: {formatRemaining(remaining)}</span>
      )}
    </div>
  );
}
