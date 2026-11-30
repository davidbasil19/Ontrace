// Is this the real token? Flags look-alikes that copy a popular ticker.
import "server-only";
import { NATIVE_MINT_STR, USDC_MINT_STR } from "./config";
import { getTokens, searchPairs } from "./market";

export interface TokenCheck {
  mint: string;
  symbol: string;
  status: "verified" | "unverified" | "impostor";
  reason: string;
  liquidity: number | null;
  lookalike?: { mint: string; symbol: string; liquidity: number };
}

const KNOWN = new Set([
  NATIVE_MINT_STR,
  USDC_MINT_STR,
  "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", // USDC mainnet
  "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB", // USDT mainnet
  "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU", // USDC devnet (Circle)
]);
const VERIFIED_LIQUIDITY = 50_000;
const cache = new Map<string, { at: number; v: TokenCheck }>();

export async function checkToken(mint: string): Promise<TokenCheck> {
  const hit = cache.get(mint);
  if (hit && Date.now() - hit.at < 10 * 60_000) return hit.v;
  const t = (await getTokens([mint]))[mint];
  const symbol = t?.symbol ?? mint.slice(0, 4);
  const liquidity = t?.liquidity ?? null;
  let v: TokenCheck;
  if (KNOWN.has(mint)) {
    v = { mint, symbol, status: "verified", reason: "Well-known token", liquidity };
  } else {
    let look: TokenCheck["lookalike"];
    if (t?.symbol && t.symbol.length >= 2) {
      const pairs = await searchPairs(t.symbol).catch(() => []);
      const rival = pairs.find((p) => p.mint !== mint && p.symbol.toLowerCase() === t.symbol.toLowerCase());
      if (rival && rival.liquidity >= Math.max(100_000, 20 * (liquidity ?? 0))) look = rival;
    }
    if (look) {
      v = { mint, symbol, status: "impostor", reason: `Another $${look.symbol} with far more trading uses a different address. This may be a copy.`, liquidity, lookalike: look };
    } else if ((liquidity ?? 0) >= VERIFIED_LIQUIDITY) {
      v = { mint, symbol, status: "verified", reason: `Trading on DEXs with $${Math.round((liquidity ?? 0) / 1000)}K+ liquidity`, liquidity };
    } else {
      v = { mint, symbol, status: "unverified", reason: liquidity ? "Low trading activity. Check the address before trading." : "No market data found. Check the address before trading.", liquidity };
    }
  }
  cache.set(mint, { at: Date.now(), v });
  return v;
}
