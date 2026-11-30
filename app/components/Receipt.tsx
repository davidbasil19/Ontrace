"use client";
import Link from "next/link";
import { CLUSTER, explorerAccount, explorerTx } from "@/lib/config";
import { dealView, type TokenLite } from "@/lib/deal";
import type { DealJSON } from "@/lib/dealServer";
import { fmtNum, short } from "@/lib/format";
import { useTokens } from "@/lib/hooks";

/** Permanent receipt for a closed deal: final terms, both wallets, time and transaction. */
export default function Receipt({ d, isMaker }: { d: DealJSON; isMaker: boolean }) {
  const t = useTokens([d.giveMint, d.wantMint]);
  const lite = (m: string): TokenLite => t[m] ?? (d.tokens?.[m] ? { mint: m, ...d.tokens[m] } : { mint: m, symbol: "…", decimals: null, priceUsd: null });
  const v = dealView(d, lite(d.giveMint), lite(d.wantMint));
  const when = d.closedAt ? new Date(d.closedAt * 1000).toUTCString().replace(" GMT", " UTC") : "—";
  const filled = d.state === "filled";
  const repost = `/create?mint=${v.token.mint}&side=${v.side === "SELL" ? "SELL" : "BUY"}&amount=${v.tokenAmount}&price=${v.price}&pay=${v.pay.mint}${d.taker ? `&taker=${d.taker}` : ""}`;
  return (
    <div className="card mx-auto max-w-xl space-y-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">{filled ? "Deal receipt" : d.state === "cancelled" ? "Deal cancelled" : "Deal closed"}</h1>
        <span className={`rounded px-2 py-0.5 text-xs font-bold ${filled ? "bg-up/15 text-up" : "bg-line text-muted"}`}>{filled ? "FILLED" : d.state.toUpperCase()}</span>
      </div>
      <div className="rounded-xl bg-paper p-4 text-sm">
        <Row k={filled ? "Seller gave" : "Seller offered"} v={`${fmtNum(v.giveUi)} ${lite(d.giveMint).symbol}`} />
        <Row k={filled ? "Buyer paid" : "Asked for"} v={`${fmtNum(v.wantUi)} ${lite(d.wantMint).symbol}`} />
        <Row k="Price" v={isFinite(v.price) ? `${fmtNum(v.price, 10)} ${v.pay.symbol} per ${v.token.symbol}` : "…"} />
        <Row k="Seller" v={<a className="font-mono hover:text-accent" href={explorerAccount(d.maker)} target="_blank" rel="noreferrer">{d.maker}</a>} />
        {d.filledBy && <Row k="Buyer" v={<a className="font-mono hover:text-accent" href={explorerAccount(d.filledBy)} target="_blank" rel="noreferrer">{d.filledBy}</a>} />}
        <Row k={filled ? "Settled" : "Closed"} v={when} />
        <Row k="Token given" v={<a className="hover:text-accent" href={explorerAccount(d.giveMint)} target="_blank" rel="noreferrer">{d.giveMint}</a>} />
        <Row k="Paid with" v={<a className="hover:text-accent" href={explorerAccount(d.wantMint)} target="_blank" rel="noreferrer">{d.wantMint}</a>} />
        <Row k="Network" v={CLUSTER === "devnet" ? "Solana devnet (test network)" : "Solana mainnet"} />
        <Row k="Deal ID" v={d.id} />
      </div>
      {d.fillSig && (
        <a className="btn-ghost w-full" href={explorerTx(d.fillSig)} target="_blank" rel="noreferrer">View the settlement transaction on Solscan ↗</a>
      )}
      {CLUSTER === "devnet" && (
        <div className="rounded-xl border border-signal/30 bg-signal/5 p-3 text-xs text-signal">
          Devnet test deal: these are test tokens with <b>no real value</b>. On mainnet the same receipt shows real assets.
        </div>
      )}
      <p className="text-xs text-muted">
        {filled ? "Both sides moved in this one transaction. The record above is permanent on the Solana blockchain." : "Nothing moved. The signed deal can no longer be used."}
      </p>
      <div className="flex flex-wrap gap-2">
        {isMaker && <Link className="btn-accent" href={repost}>Repost this offer</Link>}
        <Link className="btn-ghost" href="/">Browse open offers</Link>
      </div>
    </div>
  );
}

const Row = ({ k, v }: { k: string; v: React.ReactNode }) => (
  <div className="flex flex-col gap-0.5 border-b border-line py-2 last:border-0 sm:flex-row sm:justify-between sm:gap-4">
    <span className="shrink-0 text-muted">{k}</span>
    <span className="min-w-0 break-all text-right font-mono text-xs sm:text-sm">{v}</span>
  </div>
);
