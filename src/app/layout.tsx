import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "IPL 2026 Fantasy",
  description: "Fantasy cricket app for IPL 2026"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-zinc-950 text-zinc-50">
        <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
