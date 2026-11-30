import { PublicKey } from "@solana/web3.js";
import { fail, guard, ok } from "@/lib/api";
import { getStats, serverConn } from "@/lib/dealServer";
import { kv } from "@/lib/store";

// OnTrace track record + rough wallet age (oldest of its latest 1,000 transactions).
export const GET = guard(async (_req: Request, { params }: { params: Promise<{ address: string }> }) => {
  const { address } = await params;
  let key: PublicKey;
  try {
    key = new PublicKey(address);
  } catch {
    return fail("Bad wallet");
  }
  const stats = await getStats(address);
  type Age = { at: number; oldest: number | null; capped: boolean };
  let age = await kv.get<Age>(`age:${address}`);
  if (!age || Date.now() - age.at > 6 * 3600_000) {
    try {
      const sigs = await serverConn.getSignaturesForAddress(key, { limit: 1000 });
      age = { at: Date.now(), oldest: sigs.length ? sigs[sigs.length - 1].blockTime ?? null : null, capped: sigs.length >= 1000 };
      await kv.set(`age:${address}`, age);
    } catch {
      age = { at: Date.now(), oldest: null, capped: false };
    }
  }
  return ok({ ...stats, walletSince: age.oldest, walletBusy: age.capped });
});
