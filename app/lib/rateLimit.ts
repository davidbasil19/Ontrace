// Simple fixed-window rate limits stored in the KV (good enough for spam control).
import "server-only";
import { createHash } from "node:crypto";
import { kv } from "./store";

export function clientId(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
  return createHash("sha256").update("ontrace:" + ip).digest("hex").slice(0, 16);
}

/** Returns an error message if over the limit, else null (and counts this hit). */
export async function limit(bucket: string, id: string, max: number, windowSec: number) {
  const win = Math.floor(Date.now() / 1000 / windowSec);
  const key = `rl:${bucket}:${id}:${win}`;
  const n = ((await kv.get<number>(key)) ?? 0) + 1;
  if (n > max) return `Too many attempts. Please wait ${Math.ceil(windowSec / 60)} minutes and try again.`;
  await kv.set(key, n);
  return null;
}
