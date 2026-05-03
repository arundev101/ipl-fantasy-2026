"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("App error boundary caught:", error);
  }, [error]);

  return (
    <div className="mx-auto max-w-xl space-y-4 rounded border border-red-900/60 bg-zinc-900 p-6">
      <h2 className="text-xl font-semibold text-red-300">Something went wrong</h2>
      <p className="text-sm text-zinc-300">
        Please retry. If the issue continues, refresh the page and try again.
      </p>
      <button className="rounded bg-red-700 px-4 py-2 font-medium" onClick={reset} type="button">
        Try again
      </button>
    </div>
  );
}
