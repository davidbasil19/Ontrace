"use client";
import Link from "next/link";
import { useState } from "react";
import { explorerAccount } from "@/lib/config";
import { short, timeAgo } from "@/lib/format";
import { useJson } from "@/lib/hooks";

type Check = {
  mint: string;
  symbol: string;
  status: "verified" | "unverified" | "impostor";
  reason: string;
  lookalike?: { mint: string; symbol: string; liquidity: number };
};

/** Verified / unverified / look-alike badge plus the full token address. */
export function TokenCheck({ mint, compact }: { mint: string; compact?: boolean }) {
  const { data, error, reload } = useJson<Check>(mint ? `/api/tokencheck?mint=${mint}` : null);
  const [copied, setCopied] = useState(false);
  const tone =
    data?.status === "verified"
      ? "border-up/30 bg-up/5 text-up"
      : data?.status === "impostor"
        ? "border-down/40 bg-down/10 text-down"
        : "border-signal/30 bg-signal/5 text-signal";
  const label = data?.status === "verified" ? "✓ Verified token" : data?.status === "impostor" ? "🚨 Possible copycat token" : "⚠ Unverified token";
  return (
    <div className={`rounded-xl border p-3 text-xs ${data ? tone : "border-line text-muted"}`}>
      <div className="flex flex-wrap items-center gap-2">
        <b className="text-[13px]">{data ? label : error ? "Couldn't check this token" : "Checking token…"}</b>
        {error && <button className="underline" onClick={reload}>Retry</button>}
        {data && !compact && <span className="text-fg/70">{data.reason}</span>}
      </div>
      {data?.lookalike && (
        <div className="mt-1 text-fg/80">
          The popular ${data.lookalike.symbol} is <span className="font-mono">{short(data.lookalike.mint, 6)}</span>.{" "}
          <Link className="underline" href={`/token/${data.lookalike.mint}`}>View the real one</Link>
        </div>
      )}
      <div className="mt-2 flex items-center gap-2 text-fg/80">
        <span className="shrink-0">Address</span>
        <code className="min-w-0 flex-1 truncate rounded bg-panel px-2 py-1 font-mono text-[11px] text-fg">{mint}</code>
        <button className="shrink-0 underline" onClick={() => navigator.clipboard.writeText(mint).then(() => (setCopied(true), setTimeout(() => setCopied(false), 1200)))}>
          {copied ? "Copied" : "Copy"}
        </button>
        <a className="shrink-0 underline" href={explorerAccount(mint)} target="_blank" rel="noreferrer">Solscan</a>
      </div>
    </div>
  );
}

type Rep = { made: number; filled: number; cancelled: number; bought: number; firstSeen: number | null; walletSince: number | null; walletBusy: boolean };

/** Seller track record on OnTrace + rough wallet age. */
export function WalletRep({ address, label = "Seller" }: { address: string; label?: string }) {
  const { data } = useJson<Rep>(`/api/wallet/${address}`);
  const since = data?.walletSince ? new Date(data.walletSince * 1000).toLocaleDateString("en-GB", { month: "short", year: "numeric" }) : null;
  return (
    <div className="rounded-xl bg-paper p-3 text-xs">
      <div className="flex items-center justify-between">
        <span className="text-muted">{label}</span>
        <Link className="font-mono hover:text-accent" href={`/wallet/${address}`}>{short(address, 6)}</Link>
      </div>
      {data ? (
        <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
          <span><b>{data.filled}</b> deals filled</span>
          <span><b>{data.bought}</b> bought</span>
          <span className={data.cancelled > data.filled && data.cancelled > 2 ? "text-down" : ""}><b>{data.cancelled}</b> cancelled</span>
          <span className="text-muted">
            {data.walletBusy ? "active wallet (1,000+ txs)" : since ? `wallet active since ${since}` : "new or empty wallet"}
          </span>
          {data.firstSeen && <span className="text-muted">on OnTrace since {timeAgo(data.firstSeen)}</span>}
          {!data.made && !data.bought && <span className="font-semibold text-signal">First OnTrace deal</span>}
        </div>
      ) : (
        <div className="mt-1.5 text-muted">Loading track record…</div>
      )}
    </div>
  );
}

/** Plain-language summary of what a signature does, shown next to every action. */
export function WhatYouSign({ role }: { role: "list" | "instant" | "confirm" | "take" | "request" }) {
  const lines: Record<typeof role, string[]> = {
    list: [
      "A free message signature that proves the listing is yours. No transaction, no fee.",
      "Nothing leaves your wallet. You'll approve each buyer before anything can settle.",
    ],
    instant: [
      "You sign the exact swap for one wallet: the amount, the price and who can take it.",
      "Nobody can change those terms. Changing anything breaks your signature.",
      "Your tokens stay in your wallet until that wallet completes it. Cancel any time before.",
    ],
    confirm: [
      "You sign the exact swap for this one buyer. They can complete it until it expires or you cancel.",
      "If you confirm several buyers, only the first to complete gets it. The rest fail safely.",
    ],
    request: ["A free message signature asking the seller to confirm you. No transaction, no fee, nothing moves."],
    take: [
      "You add your signature to the seller's signed swap and send it.",
      "Both sides move in the same instant, or nothing moves at all.",
      "Your wallet will show exactly what you send and receive. Check it before approving.",
    ],
  };
  return (
    <div className="rounded-xl border border-line bg-panel p-3 text-xs text-muted">
      <div className="mb-1 font-semibold text-fg">What you sign</div>
      <ul className="list-disc space-y-0.5 pl-4">
        {lines[role].map((l) => <li key={l}>{l}</li>)}
      </ul>
      <Link href="/security" className="mt-1 inline-block text-accent hover:underline">How OnTrace keeps you safe →</Link>
    </div>
  );
}
