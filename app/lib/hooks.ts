"use client";
import { useCallback, useEffect, useState } from "react";
import type { TokenInfo } from "./market";
import type { OfferJSON } from "./serialize";

/**
 * Fetch JSON with a timeout, optional polling and a manual retry.
 * Keeps the last good data visible while a background refresh runs.
 */
export function useJson<T>(url: string | null, pollMs = 0, timeoutMs = 15000) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);
  const [tick, setTick] = useState(0);
  const reload = useCallback(() => {
    setError(null);
    setTick((t) => t + 1);
  }, []);
  useEffect(() => {
    if (!url) return;
    let live = true;
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), timeoutMs);
    fetch(url, { signal: ctl.signal })
      .then(async (r) => {
        const d = await r.json().catch(() => null);
        if (!live) return;
        if (!r.ok || d?.error) return setError(d?.error || `Couldn't load (error ${r.status})`);
        setData(d);
        setError(null);
        setUpdatedAt(Date.now());
      })
      .catch((e) => live && setError(e?.name === "AbortError" ? "This is taking too long. The network may be busy." : "Couldn't reach the server."))
      .finally(() => clearTimeout(timer));
    const id = pollMs ? setInterval(() => setTick((t) => t + 1), pollMs) : undefined;
    return () => {
      live = false;
      ctl.abort();
      clearTimeout(timer);
      if (id) clearInterval(id);
    };
  }, [url, tick, pollMs, timeoutMs]);
  return { data, error, reload, updatedAt, loading: data === null && !error };
}

const tokenCache: Record<string, TokenInfo> = {};
export function useTokens(mints: string[]) {
  const key = [...new Set(mints.filter(Boolean))].sort().join(",");
  const [map, setMap] = useState<Record<string, TokenInfo>>(() => ({ ...tokenCache }));
  useEffect(() => {
    const missing = key.split(",").filter((m) => m && !tokenCache[m]);
    if (!missing.length) return setMap({ ...tokenCache });
    fetch(`/api/tokens?mints=${missing.join(",")}`)
      .then((r) => r.json())
      .then((d: Record<string, TokenInfo>) => {
        Object.assign(tokenCache, d);
        setMap({ ...tokenCache });
      })
      .catch(() => {});
  }, [key]);
  return map;
}

export const useOffers = (query: string, pollMs = 20000) => useJson<OfferJSON[]>(`/api/offers?${query}`, pollMs);
