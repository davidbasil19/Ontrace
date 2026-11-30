import { body, fail, guard, ok } from "@/lib/api";
import { addRequest, getDeal } from "@/lib/dealServer";
import { authMessage, verifyWalletMessage } from "@/lib/deals";
import { clientId, limit } from "@/lib/rateLimit";

export const POST = guard(async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  const b = await body<{ buyer: string; ts: number; signature: string }>(req);
  if (!b?.buyer) return fail("Missing wallet");
  const rl = (await limit("req-ip", clientId(req), 60, 3600)) ?? (await limit("req-w", b.buyer, 30, 3600));
  if (rl) return fail(rl, 429);
  const bad = verifyWalletMessage(b.buyer, authMessage("request", id, b.buyer, b.ts), b.signature, b.ts);
  if (bad) return fail(bad, 401);
  const d = await getDeal(id);
  if (!d) return fail("Deal not found", 404);
  const err = await addRequest(d, b.buyer);
  return err ? fail(err) : ok();
});
