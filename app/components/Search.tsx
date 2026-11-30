"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import TokenBadge from "./TokenBadge";
import { short } from "@/lib/format";

type R = { type: "token" | "wallet" | "deal"; address: string; symbol?: string; name?: string; icon?: string | null };

export default function Search() {
  const [q, setQ] = useState("");
  const [res, setRes] = useState<R[] | null>(null);
  const [open, setOpen] = useState(false);
  const [mac, setMac] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    setMac(/Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent));
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        ref.current?.focus();
      }
      if (e.key === "Escape") ref.current?.blur();
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  useEffect(() => {
    if (q.trim().length < 2) return setRes(null);
    const t = setTimeout(
      () =>
        fetch(`/api/search?q=${encodeURIComponent(q.trim())}`)
          .then((r) => r.json())
          .then((d) => setRes(d.results ?? []))
          .catch(() => setRes([])),
      250,
    );
    return () => clearTimeout(t);
  }, [q]);

  const go = (r: R) => {
    setOpen(false);
    setQ("");
    router.push(r.type === "token" ? `/token/${r.address}` : r.type === "deal" ? `/deal/${r.address}` : `/wallet/${r.address}`);
  };

  return (
    <div className="relative w-full sm:w-72">
      <input
        ref={ref}
        className="input pr-14"
        placeholder="Search token, wallet or deal ID"
        aria-label="Search tokens, wallets or deal IDs"
        value={q}
        onChange={(e) => (setQ(e.target.value), setOpen(true))}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => e.key === "Enter" && res?.[0] && go(res[0])}
      />
      <kbd className="pointer-events-none absolute right-2 top-2 hidden rounded border border-line bg-paper px-1.5 text-[10px] text-muted sm:block">{mac ? "⌘K" : "Ctrl K"}</kbd>
      {open && (
        <div className="card absolute right-0 z-50 mt-2 w-full overflow-hidden sm:w-96">
          {!res && (
            <div className="space-y-1 p-3 text-xs text-muted">
              <div><b className="text-fg">Token</b> name, $ticker or address → its open deals and top holders</div>
              <div><b className="text-fg">Wallet</b> address → that wallet&apos;s open deals and track record</div>
              <div><b className="text-fg">Deal ID</b> or link → the deal itself</div>
            </div>
          )}
          {res && !res.length && <div className="p-3 text-xs text-muted">No matches. Try pasting the token&apos;s address.</div>}
          {res?.map((r) => (
            <button key={r.type + r.address} onMouseDown={() => go(r)} className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-paper">
              {r.type === "token" ? (
                <TokenBadge icon={r.icon} symbol={r.symbol ?? "?"} sub={r.name} />
              ) : (
                <span><span className="text-muted">{r.type === "deal" ? "Deal" : "Wallet"}</span> {short(r.address, 6)}</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
