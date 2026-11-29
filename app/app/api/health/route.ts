import { NextResponse } from "next/server";
import { CLUSTER, SITE_URL } from "@/lib/config";
import { serverConn } from "@/lib/dealServer";
import { kv, kvConfigured } from "@/lib/store";

// Setup check: shows what's connected (never shows secret values).
export async function GET() {
  const out: Record<string, unknown> = {
    cluster: CLUSTER,
    siteUrl: SITE_URL,
    database: kvConfigured ? "connected" : "NOT CONNECTED (Vercel Marketplace → Upstash Redis → connect to this project, then redeploy)",
    databaseVarsFound: ["KV_REST_API_URL", "KV_REST_API_TOKEN", "UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN"].filter((k) => !!process.env[k]),
    privateRpc: process.env.SOLANA_RPC_URL ? "set" : "not set (using public RPC)",
  };
  try {
    out.rpcSlot = await serverConn.getSlot();
  } catch (e) {
    out.rpcError = (e as Error).message;
  }
  if (kvConfigured) {
    try {
      await kv.set("health:ping", Date.now());
      out.databaseWrite = "ok";
    } catch (e) {
      out.databaseError = (e as Error).message;
    }
  }
  return NextResponse.json(out);
}
