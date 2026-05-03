import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  const checks: Record<string, string> = {
    app: "ok",
    env: "ok",
    db: "unknown"
  };

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    checks.env = "missing";
  }

  try {
    const admin = createSupabaseAdminClient();
    const { error } = await admin.from("teams").select("id").limit(1);
    checks.db = error ? "error" : "ok";
  } catch {
    checks.db = "error";
  }

  const isHealthy = checks.app === "ok" && checks.env === "ok" && checks.db === "ok";
  return NextResponse.json(
    {
      status: isHealthy ? "ok" : "degraded",
      checks,
      timestamp: new Date().toISOString()
    },
    { status: isHealthy ? 200 : 503 }
  );
}
