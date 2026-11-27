'use client';

import React from 'react';
import { useEngine } from '@/lib/engine-context';
import { fmtNum, fmtSol } from '@/lib/format';
import { WalletChecker } from '@/components/WalletChecker';
import { ScatterIcon } from '@/components/PrismLogo';
import { PrismCanvas } from '@/components/PrismCanvas';
import { LiveFeed } from '@/components/LiveFeed';

export default function ScatterPage() {
  const { snapshot } = useEngine();

  const scatterEvents = snapshot.feed.filter((e) => e.channel === 'scatter');
  const retentionPct = snapshot.scatter.walletsReached
    ? ((snapshot.scatter.stillHolding / snapshot.scatter.walletsReached) * 100).toFixed(1)
    : '0';

  return (
    <>
      <section className="chamber-head">
        <div className="chamber-title-row">
          <ScatterIcon size={28} />
          <h1 className="display-s">Scatter</h1>
          <span className="chamber-share share-scatter num">1/3 of fees</span>
        </div>
        <p className="lede">
          New holders on autopilot. A third of every trading fee buys $PRISM and sends it, free, to
          real Solana traders who don&apos;t hold it yet. Nothing to claim, bots filtered out, one
          drop per wallet.
        </p>
      </section>

      <PrismCanvas mode="scatter" height={280} />

      <section className="metric-strip">
        <div className="metric-cell">
          <span className="meta-label">New holders</span>
          <strong className="stat-val num" style={{ color: 'var(--scatter-soft)' }}>
            {fmtNum(snapshot.scatter.walletsReached)}
          </strong>
          <span className="meta-label">wallets that got a drop</span>
        </div>
        <div className="metric-cell">
          <span className="meta-label">Still holding</span>
          <strong className="stat-val num">{fmtNum(snapshot.scatter.stillHolding)}</strong>
          <span className="meta-label">{retentionPct}% kept their $PRISM</span>
        </div>
        <div className="metric-cell">
          <span className="meta-label">Total holders</span>
          <strong className="stat-val num">{fmtNum(snapshot.scatter.holdersNow)}</strong>
          <span className="meta-label">wallets holding $PRISM</span>
        </div>
        <div className="metric-cell">
          <span className="meta-label">Next in line</span>
          <strong className="stat-val num">{fmtNum(snapshot.scatter.queueCount)}</strong>
          <span className="meta-label">traders waiting for a drop</span>
        </div>
        <div className="metric-cell">
          <span className="meta-label">SOL spent</span>
          <strong className="stat-val num">{fmtSol(snapshot.scatter.boughtSol, 2)} SOL</strong>
          <span className="meta-label">buying $PRISM to give away</span>
        </div>
      </section>

      <WalletChecker />

      <section className="panel">
        <div className="section-head">
          <h2 className="h2">Latest drops</h2>
        </div>
        <LiveFeed
          events={scatterEvents}
          emptyText="No drops yet. They start as soon as enough fees have built up."
          limit={12}
        />
      </section>
    </>
  );
}
