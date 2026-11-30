import { body, fail, guard, ok } from "@/lib/api";
import { getDeal, reportDeal } from "@/lib/dealServer";
import { clientId, limit } from "@/lib/rateLimit";

// Anyone can report a deal (no wallet needed). After several distinct reports
// it's hidden from public lists and shows a warning on its page.
export const POST = guard(async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  const who = clientId(req);
  const rl = await limit("report", who, 10, 3600);
  if (rl) return fail(rl, 429);
  const b = await body<{ reason?: string }>(req);
  const d = await getDeal(id);
  if (!d) return fail("Deal not found", 404);
  const err = await reportDeal(d, who);
  if (err) return fail(err);
  console.warn(`[report] deal ${id} reason=${(b?.reason ?? "").slice(0, 200)}`);
  return ok();
});
