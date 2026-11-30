"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BRAND } from "@/lib/brand";
import Search from "./Search";

const WalletButton = dynamic(() => import("@solana/wallet-adapter-react-ui").then((m) => m.WalletMultiButton), {
  ssr: false,
  loading: () => <span className="inline-block h-10 w-[148px] rounded-xl bg-accent/20" />,
});

const NAV = [
  ["/", "Offers"],
  ["/create", "Create offer"],
  ["/me", "My deals"],
  ["/security", "How it's safe"],
] as const;

export default function Header() {
  const path = usePathname();
  const link = (href: string, label: string) => (
    <Link key={href} href={href} className={`tab whitespace-nowrap ${path === href ? "tab-on" : ""}`}>{label}</Link>
  );
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="" width={30} height={30} />
          <span className="text-[21px] font-bold lowercase tracking-tight">{BRAND.name}</span>
          <span className="rounded bg-signal/15 px-1.5 py-0.5 text-[10px] font-bold text-signal">OTC</span>
        </Link>
        <nav className="hidden items-center gap-0.5 text-sm lg:flex">{NAV.map(([h, l]) => link(h, l))}</nav>
        <div className="ml-auto flex min-w-0 items-center gap-2">
          <div className="hidden min-w-0 sm:block">
            <Search />
          </div>
          <div className="shrink-0">
            <WalletButton />
          </div>
        </div>
      </div>
      <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-2 text-sm lg:hidden">{NAV.map(([h, l]) => link(h, l))}</nav>
      <div className="px-4 pb-2 sm:hidden">
        <Search />
      </div>
    </header>
  );
}
