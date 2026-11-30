"use client";

/** Loading / error / empty row for tables and lists, with a retry button. */
export function DataState({
  loading,
  error,
  empty,
  onRetry,
  loadingText = "Loading…",
  colSpan,
}: {
  loading: boolean;
  error: string | null;
  empty?: React.ReactNode;
  onRetry?: () => void;
  loadingText?: string;
  colSpan?: number;
}) {
  const body = error ? (
    <div className="flex flex-col items-center gap-2 py-8 text-center">
      <span className="text-sm text-down">{error}</span>
      {onRetry && <button className="btn-ghost !py-1 text-xs" onClick={onRetry}>Try again</button>}
    </div>
  ) : loading ? (
    <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted">
      <span className="h-3 w-3 animate-spin rounded-full border-2 border-line border-t-accent" />
      {loadingText}
    </div>
  ) : empty ? (
    <div className="py-8 text-center text-sm text-muted">{empty}</div>
  ) : null;
  if (!body) return null;
  return colSpan ? (
    <tr>
      <td colSpan={colSpan}>{body}</td>
    </tr>
  ) : (
    body
  );
}

/** "Prices: DexScreener · updated 12s ago" */
export function SourceNote({ source, updatedAt }: { source: string; updatedAt: number | null }) {
  const ago = updatedAt ? Math.max(0, Math.round((Date.now() - updatedAt) / 1000)) : null;
  return (
    <span className="text-[11px] text-muted">
      Source: {source}
      {ago != null && ` · updated ${ago < 60 ? `${ago}s` : `${Math.round(ago / 60)}m`} ago`}
    </span>
  );
}
