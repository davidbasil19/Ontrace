import { guard, ok } from "@/lib/api";
import { pilotMetrics } from "@/lib/dealServer";

export const GET = guard(async () => ok(await pilotMetrics(30)));
