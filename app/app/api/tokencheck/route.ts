import { NextRequest } from "next/server";
import { PublicKey } from "@solana/web3.js";
import { fail, guard, ok } from "@/lib/api";
import { checkToken } from "@/lib/tokenCheck";

export const GET = guard(async (req: NextRequest) => {
  const mint = req.nextUrl.searchParams.get("mint") ?? "";
  try {
    new PublicKey(mint);
  } catch {
    return fail("Bad token address");
  }
  return ok(await checkToken(mint));
});
