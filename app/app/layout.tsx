import type { Metadata } from "next";
import "./globals.css";
import Providers from "@/components/Providers";
import Header from "@/components/Header";
import { BRAND } from "@/lib/brand";
import { CLUSTER, SITE_URL } from "@/lib/config";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `${BRAND.product} — trade Solana tokens wallet-to-wallet`,
  description: BRAND.pitch,
  openGraph: { title: `${BRAND.name} — ${BRAND.tagline}`, description: BRAND.pitch, images: ["/og.png"] },
  twitter: { card: "summary_large_image", site: `@${BRAND.x}`, images: ["/og.png"] },
  icons: { icon: "/favicon.png", apple: "/apple-touch-icon.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">
        <Providers>
          {CLUSTER === "devnet" && (
            <div className="bg-fg px-4 py-2 text-center text-xs text-white">
              <b className="text-signal">Test network (devnet).</b> Balances and tokens here have <b>no real value</b>. Use it to try OnTrace safely. Mainnet is coming soon.
            </div>
          )}
          <Header />
          <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
          <footer className="mx-auto flex max-w-7xl flex-wrap gap-x-4 gap-y-1 px-4 py-10 text-xs text-muted">
            <a className="hover:text-accent" href="/security">How it&apos;s safe</a>
            <a className="hover:text-accent" href="/verify">Verify a deal</a>
            <a className="hover:text-accent" href="https://github.com/davidbasil19/ontrace" target="_blank" rel="noreferrer">Source code</a>
            <span>·</span>
            {BRAND.product} · non-custodial OTC on Solana · 0% platform fees · <a className="hover:text-accent" href={`https://x.com/${BRAND.x}`}>@{BRAND.x}</a> · <a className="hover:text-accent" href={`mailto:${BRAND.email}`}>{BRAND.email}</a>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
