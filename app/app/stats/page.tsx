"use client";
import { DataState } from "@/components/DataState";
import { useJson } from "@/lib/hooks";

type M = {
  windowDays: number;
  offers: number;
  qualifiedOffers: number;
  open: number;
  filled: number;
  fillRate: number;
  medianTimeToFillSec: number | null;
  makers: number;
  repeatMakers: number;
  uniqueBuyers: number;
  requestDeals: number;
  instantDeals: number;
  reportedDeals: number;
};

const dur = (s: number | null) =>
  s == null ? "—" : s < 3600 ? `${Math.round(s / 60)} min` : s < 86400 ? `${(s / 3600).toFixed(1)} h` : `${(s / 86400).toFixed(1)} days`;

export default function Stats() {
  const { data, loading, error, reload } = useJson<M>("/api/stats", 60000);
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold">Pilot stats</h1>
        <p className="mt-1 text-muted">Is OnTrace getting real traction? Last {data?.windowDays ?? 30} days, from OnTrace&apos;s deal records.</p>
      </div>
      {!data && <DataState loading={loading} error={error} onRetry={reload} loadingText="Crunching numbers…" />}
      {data && (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Tile k="Qualified offers" v={data.qualifiedOffers} sub={`${data.offers} total · ${data.open} open now`} />
            <Tile k="Offer-to-fill rate" v={`${Math.round(data.fillRate * 100)}%`} sub={`${data.filled} filled`} />
            <Tile k="Median time to fill" v={dur(data.medianTimeToFillSec)} sub="from posting to settlement" />
            <Tile k="Repeat makers" v={data.repeatMakers} sub={`of ${data.makers} makers posted 2+ offers`} />
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Tile k="Unique buyers" v={data.uniqueBuyers} />
            <Tile k="Open (request) deals" v={data.requestDeals} />
            <Tile k="Private (instant) deals" v={data.instantDeals} />
            <Tile k="Reported deals" v={data.reportedDeals} />
          </div>
          <p className="text-xs text-muted">
            Qualified = not reported, and the seller held the tokens when last checked. Private deal details aren&apos;t shown here, only counts.
          </p>
        </>
      )}
    </div>
  );
}

const Tile = ({ k, v, sub }: { k: string; v: React.ReactNode; sub?: string }) => (
  <div className="card p-4">
    <div className="text-xs text-muted">{k}</div>
    <div className="mt-1 text-3xl font-extrabold tracking-tight">{v}</div>
    {sub && <div className="mt-1 text-xs text-muted">{sub}</div>}
  </div>
);
