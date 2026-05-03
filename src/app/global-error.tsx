"use client";

export default function RootGlobalError() {
  return (
    <html>
      <body className="bg-zinc-950 p-6 text-zinc-100">
        <div className="mx-auto max-w-xl space-y-3 rounded border border-red-900/60 bg-zinc-900 p-6">
          <h2 className="text-xl font-semibold text-red-300">Unexpected application error</h2>
          <p className="text-sm text-zinc-300">
            The app encountered a critical error. Please refresh this page.
          </p>
        </div>
      </body>
    </html>
  );
}
