"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useOffers, useTokens } from "@/lib/hooks";
import { dealView, type TokenLite } from "@/lib/deal";
import { fmtNum, fmtPct, short, timeLeft } from "@/lib/format";
import type { OfferJSON } from "@/lib/serialize";
import TokenBadge from "./TokenBadge";
import { DataState } from "./DataState";
import { useHiddenSellers } from "@/lib/hidden";

const lite = (m: string, t?: TokenLite): TokenLite => t ?? { mint: m, symbol: short(m, 3), decimals: null, priceUsd: null };

export default function OffersBoard({ query = "", title = "Active OTC offers", empty, filter = true }: { query?: string; title?: string; empty?: React.ReactNode; filter?: boolean }) {
  const { data, loading, error, reload } = useOffers(query || "status=live");
  const [q, setQ] = useState("");
  const { hidden } = useHiddenSellers();
  const offers = data ?? [];
  const tokens = useTokens(offers.flatMap((o) => [o.giveMint, o.wantMint]));
  const [side, setSide] = useState<"ALL" | "SELL" | "BUY">("ALL");
  const [sort, setSort] = useState<"new" | "deal" | "expiry">("new");

  const rows = useMemo(() => {
    const r = offers
      .map((o) => ({ o, v: dealView(o, lite(o.giveMint, tokens[o.giveMint]), lite(o.wantMint, tokens[o.wantMint])) }))
      .filter((x) => !hidden.includes(x.o.maker))
      .filter((x) => side === "ALL" || x.v.side === side)
      .filter((x) => {
        const n = q.trim().toLowerCase().replace(/^\$/, "");
        return !n || x.v.token.symbol.toLowerCase().includes(n) || x.v.token.mint.toLowerCase() === n || (x.v.token.name ?? "").toLowerCase().includes(n);
      });
    if (sort === "deal") r.sort((a, b) => score(a) - score(b));
    if (sort === "expiry") r.sort((a, b) => a.o.expiresAt - b.o.expiresAt);
    return r;
  }, [offers, tokens, side, sort, q, hidden]);

  return (
    <section className="card overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-line p-3">
        <h2 className="mr-2 font-bold">{title}</h2>
        {(["ALL", "SELL", "BUY"] as const).map((s) => (
          <button key={s} className={`tab ${side === s ? "tab-on" : ""}`} onClick={() => setSide(s)}>{s === "ALL" ? "All" : s === "SELL" ? "Sells" : "Buys"}</button>
        ))}
        {filter && (
          <input className="input !w-44 !py-1 text-xs" placeholder="Filter by token" value={q} onChange={(e) => setQ(e.target.value)} />
        )}
        <select className="input ml-auto !w-auto !py-1 text-xs" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
          <option value="new">Newest</option>
          <option value="deal">Best vs market</option>
          <option value="expiry">Ending soon</option>
        </select>
        <button className="tab" onClick={reload} aria-label="Refresh">↻</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-muted">
            <tr>
              <th className="px-3 py-2">Side</th>
              <th className="px-3 py-2">Token</th>
              <th className="px-3 py-2 text-right">Amount</th>
              <th className="px-3 py-2 text-right">Price</th>
              <th className="px-3 py-2 text-right">vs mkt</th>
              <th className="px-3 py-2 text-right">Expires</th>
              <th className="px-3 py-2">Maker</th>
              <th />
            </tr>
          </thead>
          <tbody>
            <DataState
              colSpan={8}
              loading={loading}
              error={error && !data ? error : null}
              onRetry={reload}
              loadingText="Loading offers…"
              empty={!rows.length ? (q ? `No open offers match “${q}”.` : empty ?? (
                <div className="space-y-3">
                  <div>No open offers yet. Be the first in your community.</div>
                  <div className="flex flex-wrap justify-center gap-2">
                    <a className="btn-accent !py-1.5 text-xs" href="/create">Create a sell offer</a>
                    <a className="btn-ghost !py-1.5 text-xs" href="/create?side=BUY">Post a buy request</a>
                  </div>
                </div>
              )) : null}
            />
            {rows.map(({ o, v }) => (
              <tr key={o.address} className="border-t border-line hover:bg-line/40">
                <td className="whitespace-nowrap px-3 py-2"><SideTag side={v.side} /> <KindTag kind={(o as DealLike).kind} /></td>
                <td className="px-3 py-2"><Link href={`/token/${v.token.mint}`} className="flex items-center gap-1"><TokenBadge icon={v.token.icon} symbol={v.token.symbol} size={22} /><VerifiedMark liq={(v.token as { liquidity?: number | null }).liquidity} /></Link></td>
                <td className="px-3 py-2 text-right font-mono">{fmtNum(v.tokenAmount)}</td>
                <td className="px-3 py-2 text-right font-mono">{fmtNum(v.price, 8)} {v.pay.symbol}</td>
                <td className={`px-3 py-2 text-right font-mono ${goodDeal(v.side, v.vsMarket) ? "text-up" : "text-down"}`}>{fmtPct(v.vsMarket)}</td>
                <td className="px-3 py-2 text-right font-mono text-muted">{timeLeft(o.expiresAt)}</td>
                <td className="px-3 py-2 font-mono text-xs"><Link href={`/wallet/${o.maker}`} className="hover:text-accent">{short(o.maker)}</Link></td>
                <td className="px-3 py-2 text-right"><Link className="btn-accent !py-1 text-xs" href={`/deal/${o.address}`}>{(o as DealLike).kind === "request" ? "Request" : v.side === "SELL" ? "Buy" : "Sell"}</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/** For takers: a sell below market or a buy above market is a good deal. */
export const goodDeal = (side: "SELL" | "BUY", vs: number | null) => vs != null && (side === "SELL" ? vs <= 0 : vs >= 0);
const score = ({ v }: { v: ReturnType<typeof dealView> }) => (v.vsMarket == null ? 1e9 : v.side === "SELL" ? v.vsMarket : -v.vsMarket);
export const SideTag = ({ side }: { side: "SELL" | "BUY" }) => (
  <span className={`rounded px-1.5 py-0.5 text-[11px] font-bold ${side === "SELL" ? "bg-down/15 text-down" : "bg-up/15 text-up"}`}>{side}</span>
);
/** Quick hint on the board; the deal page runs the full copycat check. */
const VerifiedMark = ({ liq }: { liq?: number | null }) =>
  (liq ?? 0) >= 50_000 ? <span title="Actively traded token" className="text-[11px] text-up">✓</span> : <span title="Low or no trading activity: check the token address" className="text-[11px] text-signal">⚠</span>;

type DealLike = OfferJSON & { kind?: "instant" | "request" };
export const KindTag = ({ kind }: { kind?: "instant" | "request" }) =>
  kind === "request" ? (
    <span title="Open deal: request it, the seller confirms" className="rounded bg-signal/10 px-1.5 py-0.5 text-[11px] font-bold text-signal">REQUEST</span>
  ) : (
    <span title="Private deal: the named wallet can take it instantly" className="rounded bg-accent/10 px-1.5 py-0.5 text-[11px] font-bold text-accent">INSTANT 🔒</span>
  );
export type { OfferJSON };
