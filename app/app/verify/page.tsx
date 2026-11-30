"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { DealJSON } from "@/lib/dealServer";
import { dealHeadline, dealView, type TokenLite } from "@/lib/deal";
import { short, timeLeft } from "@/lib/format";
import { useTokens } from "@/lib/hooks";
import { TokenCheck, WalletRep } from "@/components/Trust";

function idFrom(input: string) {
  const s = input.trim();
  const m = s.match(/\/deal\/([1-9A-HJ-NP-Za-km-z]{12,24})/) || s.match(/^([1-9A-HJ-NP-Za-km-z]{12,24})$/);
  return m?.[1] ?? null;
}

function Verify() {
  const sp = useSearchParams();
  const [input, setInput] = useState(sp.get("id") ?? "");
  const [state, setState] = useState<{ deal?: DealJSON; notFound?: boolean; bad?: boolean; host?: string } | null>(null);
  const t = useTokens(state?.deal ? [state.deal.giveMint, state.deal.wantMint] : []);

  async function check(value = input) {
    const s = value.trim();
    let host: string | undefined;
    try {
      host = new URL(s).host;
    } catch {}
    const id = idFrom(s);
    if (!id) return setState({ bad: true, host });
    const r = await fetch(`/api/deals/${id}`);
    setState(r.ok ? { deal: await r.json(), host } : { notFound: true, host });
  }
  useEffect(() => {
    if (sp.get("id")) check(sp.get("id")!);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fakeHost = state?.host && !/(^|\.)ontrace\.space$/.test(state.host) && !/vercel\.app$|localhost/.test(state.host);
  const d = state?.deal;
  const lite = (m: string): TokenLite => t[m] ?? (d?.tokens?.[m] ? { mint: m, ...d.tokens[m] } : { mint: m, symbol: "…", decimals: null, priceUsd: null });

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="text-center">
        <h1 className="text-2xl font-extrabold">Verify a deal</h1>
        <p className="mt-1 text-muted">Paste a deal link or ID. This checks it directly with OnTrace, not from a screenshot.</p>
      </div>
      <div className="card flex gap-2 p-4">
        <input className="input" placeholder="https://ontrace.space/deal/… or deal ID" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && check()} />
        <button className="btn-accent" onClick={() => check()}>Verify</button>
      </div>
      {fakeHost && (
        <div className="rounded-xl border border-down/40 bg-down/10 p-4 text-sm text-down">
          🚨 <b>{state!.host}</b> is not OnTrace. Real deals only live on <b>ontrace.space</b>. Don&apos;t connect your wallet there.
        </div>
      )}
      {state?.bad && !fakeHost && <div className="card p-4 text-sm text-down">That doesn&apos;t look like an OnTrace deal link or ID.</div>}
      {state?.notFound && <div className="card p-4 text-sm text-down">❌ No deal with this ID exists on OnTrace. If someone sent it to you, be careful.</div>}
      {d && (
        <div className="card space-y-4 p-5">
          <div className={`rounded-xl p-3 text-sm font-semibold ${d.state === "open" && d.status === "live" ? "bg-up/10 text-up" : "bg-paper text-muted"}`}>
            {d.state === "filled"
              ? "✅ Real OnTrace deal: already filled."
              : d.state === "cancelled"
                ? "✅ Real OnTrace deal: cancelled by the seller."
                : d.status === "live"
                  ? `✅ Real OnTrace deal: live, expires in ${timeLeft(d.expiresAt)}.`
                  : d.status === "expired"
                    ? "✅ Real OnTrace deal: expired."
                    : "⚠ Real OnTrace deal, but the seller no longer holds enough to cover it."}
          </div>
          <div className="text-lg font-bold">{dealHeadline(dealView(d, lite(d.giveMint), lite(d.wantMint)))}</div>
          <TokenCheck mint={dealView(d, lite(d.giveMint), lite(d.wantMint)).token.mint} />
          <WalletRep address={d.maker} />
          <div className="text-sm text-muted">{d.kind === "instant" ? `Private deal: only ${short(d.taker ?? "", 6)} can take it.` : "Open deal: anyone can request, the seller approves."}</div>
          {d.state === "open" && <Link className="btn-accent" href={`/deal/${d.id}`}>Open the deal on ontrace.space</Link>}
        </div>
      )}
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense>
      <Verify />
    </Suspense>
  );
}
