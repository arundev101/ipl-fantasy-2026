import { NextRequest } from "next/server";

export function requestIdFromHeaders(req: NextRequest): string {
  return req.headers.get("x-request-id") ?? crypto.randomUUID();
}

type LogLevel = "info" | "warn" | "error";

export function logApi(level: LogLevel, message: string, details: Record<string, unknown>): void {
  const log = {
    level,
    message,
    ts: new Date().toISOString(),
    ...details
  };

  if (level === "error") {
    console.error(JSON.stringify(log));
    return;
  }
  if (level === "warn") {
    console.warn(JSON.stringify(log));
    return;
  }
  console.log(JSON.stringify(log));
}
