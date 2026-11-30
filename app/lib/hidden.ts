"use client";
import { useCallback, useEffect, useState } from "react";

// Sellers a visitor chose to hide. Stored only in their browser.
const KEY = "ontrace:hidden-sellers";
const read = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
};

export function useHiddenSellers() {
  const [hidden, setHidden] = useState<string[]>([]);
  useEffect(() => {
    setHidden(read());
    const on = () => setHidden(read());
    window.addEventListener("ontrace-hidden", on);
    return () => window.removeEventListener("ontrace-hidden", on);
  }, []);
  const toggle = useCallback((w: string) => {
    const cur = read();
    const next = cur.includes(w) ? cur.filter((x) => x !== w) : [...cur, w];
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
    window.dispatchEvent(new Event("ontrace-hidden"));
  }, []);
  return { hidden, toggle, isHidden: (w: string) => hidden.includes(w) };
}
