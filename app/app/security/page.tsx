export const metadata = { title: "How OnTrace keeps you safe" };

const Q = ({ q, children }: { q: string; children: React.ReactNode }) => (
  <section className="card p-5">
    <h2 className="text-lg font-bold">{q}</h2>
    <div className="mt-2 space-y-2 text-sm leading-relaxed text-fg/85">{children}</div>
  </section>
);

export default function Security() {
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="text-3xl font-extrabold">How OnTrace keeps you safe</h1>
        <p className="mt-2 text-muted">Plain answers to what you sign, what can and can&apos;t happen, and what we never touch.</p>
      </div>

      <Q q="The short version">
        <p>Every deal is a single Solana transaction that swaps both sides at once. The seller signs it first, which locks the exact terms. The buyer signs second, and it goes through. If anything is wrong (not enough funds, tokens moved, deal cancelled or expired), <b>nothing moves</b>.</p>
        <p>OnTrace never holds your tokens, your SOL, or any key that can move them. It stores signed deals and shows them to people.</p>
      </Q>

      <Q q="What exactly am I authorizing?">
        <ul className="list-disc space-y-1 pl-5">
          <li><b>Listing an open deal:</b> a free message signature proving the listing is yours. No transaction, nothing moves.</li>
          <li><b>Requesting a deal (buyer):</b> a free message signature. Nothing moves.</li>
          <li><b>Signing a private deal / confirming a buyer (seller):</b> you sign one specific swap: this token amount, for this payment, to this one wallet. It is not a general approval. It can&apos;t be reused for anything else, and it can only ever execute once.</li>
          <li><b>Buying (buyer):</b> you add your signature and send. Your wallet shows exactly what you send and receive before you approve.</li>
        </ul>
      </Q>

      <Q q="Can anyone change the terms after I sign?">
        <p>No. A Solana signature covers every detail of the transaction. If anyone, including OnTrace, changes the amount, price, token or buyer, the signature stops being valid and the network rejects it. Our server also re-checks every signed deal against its listed terms before showing it.</p>
        <p>Wallets like Phantom sometimes add their own fee or safety instructions when you sign. We allow those, because they can&apos;t move funds. We reject anything else.</p>
      </Q>

      <Q q="How does cancelling work?">
        <p>Each signed deal is tied to a small <b>deposit account</b> you own (about 0.0015 SOL, refundable). Cancelling sends one tiny transaction that updates that account, which instantly makes every copy of your signed deal invalid, even copies someone already downloaded.</p>
        <p>Open deals that no buyer has been confirmed for yet are cancelled with a free signature.</p>
      </Q>

      <Q q="What if the deal expires, or the other side never responds?">
        <ul className="list-disc space-y-1 pl-5">
          <li><b>Nobody requests or buys:</b> nothing happens. Your tokens never left your wallet.</li>
          <li><b>Expiry:</b> OnTrace stops serving the deal at the expiry time. If you signed it for a buyer, cancel it too: that closes it on-chain for good and frees your deposit.</li>
          <li><b>You confirmed a buyer who never completes:</b> nothing moves. Cancel when you like, or confirm someone else (only one can ever complete it).</li>
          <li><b>You moved your tokens after listing:</b> the deal is marked unfunded and any attempt to take it fails. The buyer loses only a tiny network fee.</li>
        </ul>
      </Q>

      <Q q="How do I spot a fake deal?">
        <ul className="list-disc space-y-1 pl-5">
          <li><b>Check the site:</b> real deals only live on <b>ontrace.space</b>. In X, Blinks show the verified ontrace.space domain.</li>
          <li><b>Check the token:</b> every deal shows a ✓ Verified, ⚠ Unverified or 🚨 copycat badge, plus the full token address. Copycat tokens with a famous ticker are the most common scam.</li>
          <li><b>Check the seller:</b> deals show the seller&apos;s OnTrace track record and wallet age.</li>
          <li><b>Never trust a screenshot:</b> paste the link into <a className="text-accent underline" href="/verify">Verify a deal</a>.</li>
        </ul>
      </Q>

      <Q q="What's under the hood?">
        <p>OnTrace uses only Solana&apos;s built-in programs (System, Token, Token-2022, Associated Token and Memo). There is no custom smart contract to trust or exploit. The code is open: <a className="text-accent underline" href="https://github.com/davidbasil19/ontrace" target="_blank" rel="noreferrer">github.com/davidbasil19/ontrace</a>.</p>
        <p><b>Not audited yet.</b> The deal logic is covered by automated end-to-end tests against a local Solana network. An independent review is planned before we promote larger deals. Start small.</p>
      </Q>
    </div>
  );
}
