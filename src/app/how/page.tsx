'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { DepthIcon, FlareIcon, ScatterIcon } from '@/components/PrismLogo';

const STEPS = [
  {
    n: '01',
    title: 'Every trade pays a small fee',
    summary: 'Each buy and sell on pump.fun (and later PumpSwap) pays a creator fee to the PRISM engine.',
    detail: 'Fee collection',
    body: 'Every buy and sell on the bonding curve, and later on PumpSwap, pays a creator fee into the coin’s own PRISM engine wallet. The engine collects that SOL automatically whenever there’s enough to be worth a transaction, and logs each collection once using its Solana transaction ID, so nothing is ever counted twice.',
  },
  {
    n: '02',
    title: 'The fee is split a third each',
    summary: 'After Solana fees, the SOL goes into three separate pots: Flare, Scatter and Depth.',
    detail: 'Three separate pots',
    body: 'First the engine sets aside what it needs for Solana network fees, wallet setup rent for new holders and a small safety buffer (about 5% in total). The rest is split exactly a third each into three separate pots. Each pot keeps its own balance, so one can never spend another’s money.',
  },
  {
    n: '03',
    title: 'Flare buys $PRISM and burns it',
    summary: 'Once the Flare pot has enough, it buys $PRISM on the market and burns it forever.',
    detail: 'Supply goes down',
    body: 'When the Flare pot reaches its minimum, the engine buys $PRISM on the open market and immediately burns it using Solana’s standard token burn. Those tokens are gone from the 1 billion supply for good, and every burn can be checked on Solscan.',
  },
  {
    n: '04',
    title: 'Scatter gives $PRISM to new holders',
    summary: 'It finds real Solana traders who don’t hold $PRISM yet and sends them some for free.',
    detail: 'New holders, no bots',
    body: 'In the background, the engine looks at recent Solana trades to find real people who trade several different tokens and don’t hold $PRISM yet. It skips pools, programs and high-speed bots. Then it buys $PRISM and drops a small amount straight into those wallets. Each wallet can only ever get one drop.',
  },
  {
    n: '05',
    title: 'Depth saves SOL, then locks liquidity',
    summary: 'Depth saves its SOL until graduation, then adds it to the PumpSwap pool and locks it forever.',
    detail: 'Liquidity nobody can pull',
    body: 'While a coin is still on the pump.fun bonding curve, there’s no pool to add liquidity to, so Depth holds its share as SOL where anyone can see it. The moment the coin graduates to PumpSwap, Depth swaps half into tokens, adds both sides to the pool a bit at a time (so the price doesn’t jump) and burns the pool’s LP tokens in the same transaction. That locks the liquidity forever.',
  },
];

const SAFEGUARDS = [
  {
    title: 'Spending limits',
    body: 'Hard limits cap how much SOL any single buy, drop or liquidity deposit can spend, per transaction and per 24 hours.',
  },
  {
    title: 'Write it down first',
    body: 'Every transaction is logged before it’s sent, so a restart can never cause a double buy, a double drop or lost records.',
  },
  {
    title: 'Automatic pause',
    body: 'If Solana gets congested and transactions keep failing, the engine pauses itself and picks up again once things calm down.',
  },
  {
    title: 'Constant checking',
    body: 'Every few minutes the engine compares the real balances on Solana with its own records, to make sure they always match.',
  },
];

const FAQS = [
  {
    q: 'Do I need to connect a wallet or claim anything to get Scatter drops?',
    a: 'No. You never connect a wallet, sign anything or pay a fee. The engine covers the Solana network fee and the ~0.002 SOL it costs to set up the token in your wallet. PRISM will never ask for your private key or seed phrase.',
  },
  {
    q: 'Is there a dev share or hidden cut?',
    a: 'No. 0% goes to the dev. About 5% of fees covers Solana network fees, wallet setup rent for new holders and a small safety buffer. Every one of those costs is listed line by line on the Transparency page, separately from Flare, Scatter and Depth.',
  },
  {
    q: 'Can the team or coin creator ever pull the liquidity?',
    a: 'No. Every time Depth adds liquidity, the LP tokens that would let someone withdraw it are burned in the same transaction. After that, no one can take that liquidity out, ever.',
  },
  {
    q: 'How does Scatter keep bots out?',
    a: 'A wallet only qualifies if it has recently traded several different Solana tokens, is a normal person’s wallet (not a pool or program), and doesn’t show high-speed bot behaviour. And each wallet can only ever get one drop.',
  },
  {
    q: 'Why is the Depth share kept as SOL before graduation?',
    a: 'On pump.fun, the bonding curve handles liquidity itself, so there’s no pool to add to yet. Saving the Depth share as SOL builds a visible reserve that goes into the PumpSwap pool the moment the coin graduates.',
  },
  {
    q: 'What happens when I launch my own coin on PRISM?',
    a: 'Your coin launches on pump.fun from your wallet, like any other coin, but its trading fees go to a PRISM engine wallet that only your coin uses. You pay pump.fun’s ~0.02 SOL account rent, 0.01 SOL of starter SOL for the engine’s first transactions, and whatever you choose to buy at launch (those tokens go straight to your wallet).',
  },
  {
    q: 'Can I change the split?',
    a: 'No. Every PRISM coin uses the same split: a third each (precisely 33.33% Flare, 33.34% Scatter, 33.33% Depth, so it adds up to 100%). That way traders know exactly how any PRISM coin works without having to check.',
  },
  {
    q: 'How can I check that the burns and locks really happened?',
    a: 'Every burn, drop and liquidity lock in the live feeds links to its Solana transaction on Solscan, and the Transparency page shows every SOL in and out.',
  },
];

export default function HowPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [openStep, setOpenStep] = useState<string | null>(null);

  return (
    <>
      <section className="chamber-head">
        <h1 className="display-s">How PRISM works</h1>
        <p className="lede">
          Every trade pays a small fee. PRISM splits it three ways, automatically and forever: one
          third shrinks the supply, one third finds new holders and one third locks liquidity.
        </p>
      </section>

      <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <h2 className="h2">The whole thing in five boxes</h2>
        <div className="metric-strip flow-strip">
          <div className="metric-cell">
            <span className="meta-label">1 · Trade</span>
            <strong style={{ fontSize: 15 }}>Someone buys or sells</strong>
            <span className="meta-label">on pump.fun or PumpSwap</span>
          </div>
          <div className="metric-cell">
            <span className="meta-label">2 · Collect</span>
            <strong style={{ fontSize: 15 }}>The fee goes to the engine</strong>
            <span className="meta-label">~5% covers Solana fees</span>
          </div>
          <div className="metric-cell">
            <span className="meta-label" style={{ color: 'var(--flare-soft)' }}>3 · Flare (1/3)</span>
            <strong style={{ fontSize: 15 }}>Buy and burn</strong>
            <span className="meta-label">supply goes down</span>
          </div>
          <div className="metric-cell">
            <span className="meta-label" style={{ color: 'var(--scatter-soft)' }}>3 · Scatter (1/3)</span>
            <strong style={{ fontSize: 15 }}>Free drops</strong>
            <span className="meta-label">to real traders, nothing to claim</span>
          </div>
          <div className="metric-cell">
            <span className="meta-label" style={{ color: 'var(--depth-soft)' }}>3 · Depth (1/3)</span>
            <strong style={{ fontSize: 15 }}>Locked liquidity</strong>
            <span className="meta-label">saved now, locked at graduation</span>
          </div>
        </div>
      </section>

      <section className="pillars">
        <div className="pillar-card pillar-flare">
          <div className="pillar-top">
            <span className="pillar-name">
              <FlareIcon size={18} />
              Flare
            </span>
            <span className="pillar-share num">1/3</span>
          </div>
          <p className="pillar-desc">
            <strong className="pillar-lead">Supply only goes down.</strong> Saves up SOL, buys
            $PRISM on the market and burns it forever. Every burn is public.
          </p>
        </div>

        <div className="pillar-card pillar-scatter">
          <div className="pillar-top">
            <span className="pillar-name">
              <ScatterIcon size={18} />
              Scatter
            </span>
            <span className="pillar-share num">1/3</span>
          </div>
          <p className="pillar-desc">
            <strong className="pillar-lead">New holders on autopilot.</strong> Finds real Solana
            traders, skips bots, and sends them free $PRISM. The engine even pays their fees.
          </p>
        </div>

        <div className="pillar-card pillar-depth">
          <div className="pillar-top">
            <span className="pillar-name">
              <DepthIcon size={18} />
              Depth
            </span>
            <span className="pillar-share num">1/3</span>
          </div>
          <p className="pillar-desc">
            <strong className="pillar-lead">Liquidity nobody can pull.</strong> Saves SOL while on
            pump.fun, then adds it to the PumpSwap pool at graduation and locks it forever.
          </p>
        </div>
      </section>

      <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <h2 className="h2">Step by step</h2>
          <p className="muted" style={{ marginTop: 4 }}>
            Tap any step for the full detail.
          </p>
        </div>
        <div className="steps-list">
          {STEPS.map((s) => {
            const isOpen = openStep === s.n;
            return (
              <div key={s.n} className={`step-card${isOpen ? ' open' : ''}`}>
                <div className="step-num num">{s.n}</div>
                <div>
                  <button
                    type="button"
                    className="step-toggle"
                    aria-expanded={isOpen}
                    onClick={() => setOpenStep(isOpen ? null : s.n)}
                  >
                    <span className="step-head">
                      <h3 className="h2" style={{ fontSize: 16.5 }}>
                        {s.title}
                      </h3>
                      <span className="meta-label num">{s.detail}</span>
                    </span>
                    <span className="muted step-summary">{s.summary}</span>
                    <span className="step-more">{isOpen ? 'Less −' : 'More +'}</span>
                  </button>
                  {isOpen ? (
                    <p className="muted" style={{ marginTop: 10, lineHeight: 1.62 }}>
                      {s.body}
                    </p>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="editorial" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h2 className="h2">Common questions</h2>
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

      <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <h2 className="h2">Built to be safe on its own</h2>
          <p className="muted" style={{ marginTop: 4 }}>
            The engine runs by itself, so it&apos;s built to stay safe even when Solana gets wild.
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

      <section className="panel" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
        <div>
          <h2 className="h2">Want this engine on your own coin?</h2>
          <p className="muted" style={{ marginTop: 4 }}>
            Launch on pump.fun with Flare, Scatter and Depth built in. It takes about a minute.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link href="/launch" className="btn btn-primary">
            Launch a coin
          </Link>
          <Link href="/transparency" className="btn btn-subtle">
            See where every SOL goes
          </Link>
        </div>
      </section>
    </>
  );
}
