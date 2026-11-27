'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { DepthIcon, FlareIcon, ScatterIcon } from '@/components/PrismLogo';

const STEPS = [
  {
    n: '01',
    title: 'Trades generate creator fees on pump.fun & PumpSwap',
    detail: 'Fee Claimer · Signature Deduplication',
    body: 'Every buy and sell on the bonding curve (and later on PumpSwap) accrues a creator fee to the coin’s dedicated PRISM engine wallet. The fees worker claims accumulated SOL automatically whenever the claimable balance exceeds transaction cost, recording each claim once by Solana transaction signature.',
  },
  {
    n: '02',
    title: 'Net SOL is refracted into three isolated books',
    detail: 'Strict Ledger Isolation · 33.33% / 33.34% / 33.33%',
    body: 'After reserving real Solana network fees, Scatter token-account rent, and a tiny operating buffer, the remaining SOL is split into three separate accounting books: 33.33% Flare, 33.34% Scatter, and 33.33% Depth. Because each channel tracks its own balance, one mechanism can never dip into another’s funds.',
  },
  {
    n: '03',
    title: 'Flare executes open-market buybacks & SPL burns',
    detail: 'Permanent Supply Reduction',
    body: 'Once the Flare book crosses its minimum execution threshold, the buyback worker purchases $PRISM directly off the market and immediately invokes the SPL Token Burn instruction. Burned tokens are permanently removed from the 1B supply and verifiable on Solscan.',
  },
  {
    n: '04',
    title: 'Scatter discovers & seeds active Solana traders',
    detail: 'Anti-Bot Eligibility · Zero Claim Required',
    body: 'Continuously in the background, the discovery & eligibility workers index recent Solana swaps to find real, active multi-token user wallets that do not hold $PRISM yet — filtering out pools, programs, and high-frequency bots. The distribution worker buys $PRISM and drops small starter positions directly into those wallets. Each address can receive once, enforced at the database layer.',
  },
  {
    n: '05',
    title: 'Depth reserves SOL & burns PumpSwap LP at graduation',
    detail: 'Atomic Deposit + LP Burn',
    body: 'While a token trades on the pump.fun bonding curve, there is no external AMM pool to add liquidity to. Depth holds its 33.33% share visibly in SOL until graduation. The moment the coin migrates to PumpSwap, Depth swaps half to tokens, deposits both sides into the pool in paced tranches (preventing price shocks), and burns the resulting LP tokens inside the exact same transaction.',
  },
];

const SAFEGUARDS = [
  {
    title: 'Per-action & 24h spend caps',
    body: 'Hard caps limit how much SOL any single buyback, distribution batch, or LP deposit can spend in one transaction or rolling 24-hour window.',
  },
  {
    title: 'Write-ahead append-only ledger',
    body: 'Every intended transaction is written to the ledger before broadcast, preventing duplicate buys, double drops, or lost accounting across restarts.',
  },
  {
    title: 'Circuit-breaker auto-pause',
    body: 'If Solana RPC congestion causes repeated transaction failures or slippage breaches, the engine pauses itself cleanly and resumes once chain conditions stabilize.',
  },
  {
    title: 'Continuous mainnet reconciliation',
    body: 'Every few minutes, the stats worker compares actual on-chain SOL and SPL token balances against the sum of all three books to guarantee zero drift.',
  },
];

const FAQS = [
  {
    q: 'Do I need to connect a wallet or claim anything to receive Scatter tokens?',
    a: 'No. Recipients never connect a wallet, sign a transaction, or pay fees. The engine pays both the Solana network fee and the ~0.002 SOL associated token-account rent. PRISM will never ask for a private key or seed phrase.',
  },
  {
    q: 'How does Scatter filter out bots and sybil wallets?',
    a: 'The eligibility worker requires recent multi-token trading history on Solana, checks that the address is a standard user wallet (not an AMM pool, PDA, or program), filters out high-frequency arbitrage/MEV signatures, and enforces a strict one-delivery-per-wallet constraint.',
  },
  {
    q: 'Why is the Depth share held as SOL before graduation?',
    a: 'On the pump.fun bonding curve, liquidity is managed by the curve itself and external LP deposits are not possible. Holding the Depth third as SOL builds a transparent reserve that pours into PumpSwap immediately upon graduation.',
  },
  {
    q: 'Can the team or coin creator ever pull Depth liquidity?',
    a: 'No. The LP tokens minted by every Depth deposit are burned inside the exact same atomic transaction, making that liquidity permanently unwithdrawable by anyone.',
  },
  {
    q: 'Is there a developer share or hidden extraction?',
    a: 'No. Real Solana gas fees, associated token-account rent for Scatter, and a minimal operating reserve are tracked line-by-line on the Transparency page and are never counted toward Flare, Scatter, or Depth.',
  },
  {
    q: 'What happens when I launch my own coin on PRISM?',
    a: 'Your coin deploys directly to pump.fun from your wallet, with its creator fee authority routed to a dedicated, isolated PRISM engine wallet. You pay pump.fun account rent (~0.02 SOL), a 0.01 SOL gas seed so the engine can submit its first transactions, and any optional initial buy (those tokens go straight to your wallet).',
  },
  {
    q: 'Can I customize the 33.3% / 33.3% / 33.3% split ratios?',
    a: 'Every coin on PRISM uses the same locked 33.33% Flare / 33.34% Scatter / 33.33% Depth split so traders always know the exact mechanics of any PRISM coin without having to audit custom parameters.',
  },
  {
    q: 'How can I verify that burns and LP locks actually happened?',
    a: 'Every single Flare burn, Scatter batch, and Depth deposit includes a direct Solscan transaction signature in the live feed and on the Transparency page.',
  },
];

export default function HowPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <>
      <section className="chamber-head">
        <h1 className="display-s">How PRISM works</h1>
        <p className="lede">
          An autonomous on-chain fee refraction engine. Every trade feeds the exact same three-way
          flywheel — shrinking supply, expanding holders, and permanently deepening liquidity.
        </p>
      </section>

      {/* Visual Fee Lifecycle Flow */}
      <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <h2 className="h2">Fee lifecycle at a glance</h2>
        <div className="metric-strip">
          <div className="metric-cell">
            <span className="meta-label">1 · Source</span>
            <strong style={{ fontSize: 15 }}>pump.fun / PumpSwap</strong>
            <span className="meta-label">Every buy &amp; sell accrues creator fee</span>
          </div>
          <div className="metric-cell">
            <span className="meta-label">2 · Claim &amp; Book</span>
            <strong style={{ fontSize: 15 }}>PRISM Engine Wallet</strong>
            <span className="meta-label">Deduped by tx signature · ~3% gas/rent</span>
          </div>
          <div className="metric-cell">
            <span className="meta-label" style={{ color: 'var(--flare-soft)' }}>3A · Flare (33.33%)</span>
            <strong style={{ fontSize: 15 }}>Buyback &amp; SPL Burn</strong>
            <span className="meta-label">Permanently removes supply</span>
          </div>
          <div className="metric-cell">
            <span className="meta-label" style={{ color: 'var(--scatter-soft)' }}>3B · Scatter (33.34%)</span>
            <strong style={{ fontSize: 15 }}>Active Trader Drops</strong>
            <span className="meta-label">1 drop/wallet · zero claim needed</span>
          </div>
          <div className="metric-cell">
            <span className="meta-label" style={{ color: 'var(--depth-soft)' }}>3C · Depth (33.33%)</span>
            <strong style={{ fontSize: 15 }}>Burned PumpSwap LP</strong>
            <span className="meta-label">Reserved pre-grad · locked forever</span>
          </div>
        </div>
      </section>

      {/* Deep-dive mechanism cards */}
      <section className="pillars">
        <div className="pillar-card pillar-flare">
          <div className="pillar-top">
            <span className="pillar-name">
              <FlareIcon size={18} />
              Flare
            </span>
            <span className="pillar-share num">33.33%</span>
          </div>
          <p className="pillar-desc">
            <strong className="pillar-lead">Deflationary buy pressure.</strong> Accumulates SOL
            until the burn threshold is met, executes an open-market buyback, and permanently
            destroys the tokens with an on-chain SPL burn instruction.
          </p>
        </div>

        <div className="pillar-card pillar-scatter">
          <div className="pillar-top">
            <span className="pillar-name">
              <ScatterIcon size={18} />
              Scatter
            </span>
            <span className="pillar-share num">33.34%</span>
          </div>
          <p className="pillar-desc">
            <strong className="pillar-lead">Organic holder discovery.</strong> Indexes real Solana
            traders active across multiple tokens, excludes bots and pools, and sends starter
            allocations directly to their wallets with rent paid by the engine.
          </p>
        </div>

        <div className="pillar-card pillar-depth">
          <div className="pillar-top">
            <span className="pillar-name">
              <DepthIcon size={18} />
              Depth
            </span>
            <span className="pillar-share num">33.33%</span>
          </div>
          <p className="pillar-desc">
            <strong className="pillar-lead">Unpullable liquidity floor.</strong> Holds SOL during
            the bonding curve phase, then adds paired SOL + token liquidity to PumpSwap in paced
            tranches at graduation — burning the LP tokens atomically.
          </p>
        </div>
      </section>

      {/* Detailed 5-step architecture */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h2 className="h2">Step-by-step architecture</h2>
        <div className="steps-list">
          {STEPS.map((s) => (
            <div key={s.n} className="step-card">
              <div className="step-num num">{s.n}</div>
              <div>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
                  <h3 className="h2" style={{ fontSize: 16.5 }}>
                    {s.title}
                  </h3>
                  <span className="meta-label num">{s.detail}</span>
                </div>
                <p className="muted" style={{ marginTop: 6, lineHeight: 1.62 }}>
                  {s.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Security & Safeguards */}
      <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <h2 className="h2">Engine safeguards &amp; accounting</h2>
          <p className="muted" style={{ marginTop: 4 }}>
            Built so autonomous execution stays safe even during extreme Solana volatility.
          </p>
        </div>
        <div className="two-col">
          {SAFEGUARDS.map((item) => (
            <div key={item.title} className="worker-card" style={{ padding: 15 }}>
              <strong style={{ fontSize: 14 }}>{item.title}</strong>
              <p className="muted" style={{ fontSize: 13, lineHeight: 1.55, marginTop: 4 }}>
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="editorial" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h2 className="h2">Frequently asked questions</h2>
        <div className="faq-list">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q} className="faq-item">
                <button
                  type="button"
                  className="faq-q"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                >
                  <span>{item.q}</span>
                  <span className="num" style={{ color: 'var(--ink-3)', fontSize: 16 }}>
                    {isOpen ? '−' : '+'}
                  </span>
                </button>
                {isOpen ? <div className="faq-a">{item.a}</div> : null}
              </div>
            );
          })}
        </div>
      </section>

      <section className="panel" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
        <div>
          <h2 className="h2">Ready to launch a self-fueling coin?</h2>
          <p className="muted" style={{ marginTop: 4 }}>
            Deploy on pump.fun with an isolated Flare · Scatter · Depth engine in under a minute.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link href="/launch" className="btn btn-primary">
            Launch a coin
          </Link>
          <Link href="/transparency" className="btn btn-subtle">
            View live ledger
          </Link>
        </div>
      </section>
    </>
  );
}
