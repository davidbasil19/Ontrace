"use client";
import Link from "next/link";
import { useWallet } from "@solana/wallet-adapter-react";
import { CLUSTER, explorerTx } from "@/lib/config";
import { dealHeadline, dealSubline, dealView, type TokenLite } from "@/lib/deal";
import type { DealJSON } from "@/lib/dealServer";
import { fmtNum, fmtPct, short, timeAgo, timeLeft } from "@/lib/format";
import { useJson, useTokens } from "@/lib/hooks";
import { useDeals } from "@/lib/useDeals";
import { goodDeal, KindTag, SideTag } from "./OffersBoard";
import ShareBlink from "./ShareBlink";
import TokenBadge from "./TokenBadge";
import { TokenCheck, WalletRep, WhatYouSign } from "./Trust";
import Receipt from "./Receipt";
import { useHiddenSellers } from "@/lib/hidden";
import { useState } from "react";

export default function DealCard({ address, initial, isNew, autoRequest }: { address: string; initial: DealJSON | null; isNew?: boolean; autoRequest?: boolean }) {
  const { data, error, reload } = useJson<DealJSON>(`/api/deals/${address}`, 10000);
  const o = data ?? initial;
  void error;
  const t = useTokens(o ? [o.giveMint, o.wantMint] : []);
  const { publicKey } = useWallet();
  const { busy, request, confirm, take, cancel } = useDeals();
  const me = publicKey?.toBase58();
  const { isHidden, toggle } = useHiddenSellers();
  const [reported, setReported] = useState<string | null>(null);

  if (!o) {
    return (
      <div className="card mx-auto max-w-xl p-8 text-center">
        <h1 className="text-xl font-bold">Deal not found</h1>
        <p className="mt-2 text-muted">No deal with this ID exists on OnTrace. If someone sent you this link, be careful.</p>
        <Link href="/" className="btn-accent mt-6">Browse open offers</Link>
      </div>
    );
  }
  if (o.state !== "open") return <Receipt d={o} isMaker={me === o.maker} />;

  const lite = (m: string): TokenLite => t[m] ?? (o.tokens?.[m] ? { mint: m, ...o.tokens[m] } : { mint: m, symbol: "…", decimals: null, priceUsd: null });
  const v = dealView(o, lite(o.giveMint), lite(o.wantMint));
  const isMaker = me === o.maker;
  const status = o.status ?? "live";
  const live = status === "live";
  const after = () => setTimeout(reload, 800);
  const buyLabel = v.side === "SELL" ? `Buy for ${fmtNum(v.payAmount)} ${v.pay.symbol}` : `Sell ${fmtNum(v.tokenAmount)} ${v.token.symbol}`;

  const role: React.ComponentProps<typeof WhatYouSign>["role"] | null = isMaker
    ? null
    : o.kind === "instant" || o.confirmed.includes(me ?? "")
      ? "take"
      : o.requests.includes(me ?? "")
        ? null
        : "request";
  const nextStep = isMaker
    ? o.kind === "instant"
      ? "Your next step: send the link to the buyer. Only their wallet can take it. You don't need to do anything else."
      : o.requests.length === 0
        ? "Your next step: share the link. When someone requests it, you'll see them under Requests and confirm with one signature."
        : o.confirmed.length && o.requests.every((r) => o.confirmed.includes(r))
          ? "Confirmed. Waiting for the buyer to complete it. Nothing moves until they do."
          : "Your next step: confirm a buyer under Requests. Nothing moves until they complete it."
    : null;

  let action: React.ReactNode;
  if (isMaker) {
    action = (
      <button className="btn-ghost w-full !py-3" disabled={busy} onClick={() => cancel(o).then((r) => r && after())}>
        {busy ? "Working…" : o.nonce ? "Cancel deal (1 small transaction)" : "Cancel listing (free)"}
      </button>
    );
  } else if (!publicKey) {
    action = <button className="btn-accent w-full !py-3" disabled>Connect wallet to take</button>;
  } else if (!live) {
    action = <button className="btn-accent w-full !py-3" disabled>{status === "expired" ? "Expired" : "Seller no longer has the tokens"}</button>;
  } else if (o.kind === "instant") {
    action =
      o.taker === me ? (
        <button className="btn-accent w-full !py-3" disabled={busy} onClick={() => take(o).then((r) => r && after())}>{busy ? "Signing…" : buyLabel}</button>
      ) : (
        <button className="btn-accent w-full !py-3" disabled>Private deal for another wallet</button>
      );
  } else if (o.confirmed.includes(me!)) {
    action = (
      <button className="btn-accent w-full !py-3" disabled={busy} onClick={() => take(o).then((r) => r && after())}>
        {busy ? "Signing…" : `Seller confirmed: ${buyLabel}`}
      </button>
    );
  } else if (o.requests.includes(me!)) {
    action = <button className="btn-ghost w-full !py-3" disabled>Requested. Waiting for the seller to confirm…</button>;
  } else {
    action = (
      <button className="btn-accent w-full !py-3" disabled={busy} onClick={() => request(o).then((r) => r !== null && after())}>
        {busy ? "Signing…" : "Request deal (free)"}
      </button>
    );
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-5 md:grid-cols-[1.2fr_1fr]">
      <div className="card space-y-5 p-6">
        {isNew && <div className="rounded-xl border border-accent/30 bg-accent/5 p-3 text-sm text-accent">Your deal is live. Share the Blink to get it filled →</div>}
        {autoRequest && !isMaker && o.kind === "request" && !o.requests.includes(me ?? "") && (
          <div className="rounded-xl border border-signal/30 bg-signal/5 p-3 text-sm text-signal">Open deal: tap “Request deal” below. Once the seller confirms, you can complete it.</div>
        )}
        <div className="flex items-center justify-between">
          <span className="flex gap-2"><SideTag side={v.side} /> <KindTag kind={o.kind} /></span>
          <span className={`text-xs font-bold ${live ? "text-up" : "text-down"}`}>● {status.toUpperCase()}</span>
        </div>
        <TokenBadge icon={v.token.icon} symbol={v.token.symbol} sub={v.token.name} size={48} />
        <div>
          <div className="text-4xl font-extrabold">{fmtNum(v.tokenAmount)} <span className="text-muted">${v.token.symbol}</span></div>
          <div className="mt-1 text-2xl">for <span className="font-bold text-signal">{fmtNum(v.payAmount)} {v.pay.symbol}</span></div>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <Stat k="Price" v={`${fmtNum(v.price, 10)} ${v.pay.symbol}`} />
          <Stat k={CLUSTER === "devnet" ? "vs market (mainnet ref.)" : "vs market"} v={fmtPct(v.vsMarket)} tone={v.vsMarket == null ? "" : goodDeal(v.side, v.vsMarket) ? "text-up" : "text-down"} />
          <Stat k="Expires in" v={timeLeft(o.expiresAt)} />
          <Stat k="Who can take it" v={o.taker ? `🔒 ${short(o.taker)}` : "Anyone (seller approves)"} />
          <Stat k="Deal ID" v={o.id} />
          <Stat k="Created" v={timeAgo(o.createdAt)} />
        </div>
        {o.flagged && (
          <div className="rounded-xl border border-down/40 bg-down/10 p-3 text-sm text-down">
            🚨 Several people reported this deal. It&apos;s hidden from public lists. Check the token and seller very carefully.
          </div>
        )}
        <GiveGet o={o} v={v} me={me} />
        <TokenCheck mint={v.token.mint} />
        <WalletRep address={o.maker} />
        {nextStep && <div className="rounded-xl border border-accent/30 bg-accent/5 p-3 text-sm text-accent">{nextStep}</div>}
        {action}
        {role && <WhatYouSign role={role} />}
        {isMaker && status === "expired" && (
          <div className="flex flex-wrap items-center gap-2 text-xs text-down">
            {o.nonce ? "This deal has expired. Cancel it to close it for good and free your deposit, then repost." : "This deal has expired."}
            <Link className="btn-ghost !py-1 text-xs" href={`/create?mint=${v.token.mint}&side=${v.side}&amount=${v.tokenAmount}&price=${v.price}&pay=${v.pay.mint}${o.taker ? `&taker=${o.taker}` : ""}`}>Repost with same terms</Link>
          </div>
        )}
        {!isMaker && (
          <div className="flex flex-wrap gap-3 text-xs text-muted">
            <button
              className="hover:text-down"
              disabled={!!reported}
              onClick={async () => {
                const reason = prompt("What's wrong with this deal? (fake token, scam, spam…)") ?? "";
                const r = await fetch(`/api/deals/${o.id}/report`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ reason }) });
                const d = await r.json().catch(() => ({}));
                setReported(r.ok ? "Reported. Thank you." : d.error ?? "Couldn't report");
              }}
            >
              {reported ?? "⚑ Report this deal"}
            </button>
            <button className="hover:text-fg" onClick={() => toggle(o.maker)}>{isHidden(o.maker) ? "Show this seller's offers again" : "Hide offers from this seller"}</button>
          </div>
        )}
        <p className="text-xs text-muted">Real deals only live on <b>ontrace.space</b>. Screenshots prove nothing; open the link. <Link className="text-accent hover:underline" href={`/verify?id=${o.id}`}>Verify this deal</Link></p>
      </div>
      <div className="space-y-5">
        {isMaker && o.kind === "request" && <Requests deal={o} busy={busy} onConfirm={(b) => confirm(o, b).then((r) => r !== null && after())} />}
        <ShareBlink address={o.id} text={`${dealHeadline(v)}\n${dealSubline(o, v)}`} privateFor={o.taker} />
        <Link href={`/token/${v.token.mint}`} className="card block p-5 text-sm hover:border-muted">See all ${v.token.symbol} offers and top holders →</Link>
      </div>
    </div>
  );
}

/** What the viewer gives and receives (or what each side gives, for onlookers). */
function GiveGet({ o, v, me }: { o: DealJSON; v: ReturnType<typeof dealView>; me?: string }) {
  const seller = `${fmtNum(v.giveUi)} ${o.giveMint === v.token.mint ? v.token.symbol : v.pay.symbol}`;
  const buyer = `${fmtNum(v.wantUi)} ${o.wantMint === v.token.mint ? v.token.symbol : v.pay.symbol}`;
  const isSeller = me === o.maker;
  const rows = isSeller
    ? [["You give", seller], ["You receive", buyer]]
    : me
      ? [["You give", buyer], ["You receive", seller]]
      : [["Seller gives", seller], ["Buyer gives", buyer]];
  return (
    <div className="grid grid-cols-2 gap-3">
      {rows.map(([k, val], i) => (
        <div key={k} className={`rounded-xl border p-3 ${i === 0 ? "border-down/20 bg-down/5" : "border-up/20 bg-up/5"}`}>
          <div className="text-xs text-muted">{k}</div>
          <div className="font-mono text-lg font-bold">{val}</div>
        </div>
      ))}
      <div className="col-span-2 text-[11px] text-muted">
        Plus a tiny Solana network fee paid by the buyer. Expires {new Date(o.expiresAt * 1000).toLocaleString()}.
        {CLUSTER === "devnet" && <b className="text-signal"> Devnet test assets: no real value. Market comparisons use mainnet prices for reference only.</b>}
      </div>
    </div>
  );
}

export function Requests({ deal, busy, onConfirm }: { deal: DealJSON; busy: boolean; onConfirm: (buyer: string) => void }) {
  return (
    <div className="card p-5">
      <h3 className="font-bold">Requests ({deal.requests.length})</h3>
      <p className="mt-1 text-sm text-muted">Confirming signs the deal for that buyer only. They then complete it from their wallet. If you confirm several, the first to complete wins and the rest fail safely.</p>
      <ul className="mt-3 divide-y divide-line text-sm">
        {!deal.requests.length && <li className="py-3 text-muted">No requests yet. Share your Blink to get some.</li>}
        {deal.requests.map((b) => (
          <li key={b} className="flex flex-col gap-2 py-3">
            <div className="flex items-center gap-3">
            <Link href={`/wallet/${b}`} className="font-mono hover:text-accent">{short(b, 6)}</Link>
            {deal.confirmed.includes(b) ? (
              <span className="ml-auto text-xs font-bold text-up">Confirmed ✓ waiting for buyer</span>
            ) : (
              <button className="btn-accent ml-auto !py-1 text-xs" disabled={busy || deal.status !== "live"} onClick={() => onConfirm(b)}>Confirm buyer</button>
            )}
            </div>
            <WalletRep address={b} label="Buyer" />
          </li>
        ))}
      </ul>
    </div>
  );
}

const Stat = ({ k, v, tone = "" }: { k: string; v: React.ReactNode; tone?: string }) => (
  <div className="rounded-xl bg-paper p-3">
    <div className="text-xs text-muted">{k}</div>
    <div className={`truncate font-mono ${tone}`}>{v}</div>
  </div>
);
