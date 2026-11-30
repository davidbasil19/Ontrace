import Link from "next/link";
import ActivityFeed from "@/components/ActivityFeed";
import MarketsTable from "@/components/MarketsTable";
import OffersBoard from "@/components/OffersBoard";

export default function Home() {
  return (
    <div className="space-y-6">
      <section className="card p-6 md:p-8">
        <h1 className="text-3xl font-extrabold tracking-tight md:text-5xl">
          OTC deals that <span className="text-signal">travel.</span>
        </h1>
        <p className="mt-3 max-w-2xl text-muted">
          Buy or sell any Solana token wallet-to-wallet at a fixed price. No escrow, no slippage, and every deal is a link people can take straight from X.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a href="#offers" className="btn-accent !px-6 !py-3 text-base">Find an offer</a>
          <Link href="/create" className="btn-ghost !px-6 !py-3 text-base">Create an offer</Link>
        </div>
        <div className="mt-8 grid gap-4 border-t border-line pt-6 text-sm sm:grid-cols-3">
          <Step n={1} t="Create or find a deal" d="Set token, amount, price and who can take it." />
          <Step n={2} t="Share the link" d="On X or in a DM. Buyers take it from the post." />
          <Step n={3} t="Swap in one go" d="Both sides move together, or nothing moves. 0% fee." />
        </div>
      </section>

      <div id="offers" className="grid scroll-mt-28 gap-6 lg:grid-cols-[1fr_340px]">
        <OffersBoard title="Open offers" />
        <ActivityFeed />
      </div>

      <MarketsTable />
    </div>
  );
}

const Step = ({ n, t, d }: { n: number; t: string; d: string }) => (
  <div className="flex gap-3">
    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent text-xs font-bold text-white">{n}</span>
    <div>
      <div className="font-semibold">{t}</div>
      <div className="text-muted">{d}</div>
    </div>
  </div>
);
