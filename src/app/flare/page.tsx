'use client';

import React from 'react';
import { useEngine } from '@/lib/engine-context';
import { fmtNum, fmtSol } from '@/lib/format';
import { FlareIcon } from '@/components/PrismLogo';
import { PrismCanvas } from '@/components/PrismCanvas';
import { BurnChart } from '@/components/BurnChart';
import { LiveFeed } from '@/components/LiveFeed';

export default function FlarePage() {
  const { snapshot } = useEngine();
  const flareEvents = snapshot.feed.filter((e) => e.channel === 'flare');

  return (
    <>
      <section className="chamber-head">
        <div className="chamber-title-row">
          <FlareIcon size={28} />
          <h1 className="display-s">Flare</h1>
          <span className="chamber-share share-flare num">{snapshot.shares.flare}%</span>
        </div>
        <p className="lede">
          Supply only goes down. The Flare third of every trade buys $PRISM off the open market and
          burns it permanently via SPL burn — every single burn is verifiable on-chain.
        </p>
      </section>

      <PrismCanvas mode="flare" height={280} />

      <section className="metric-strip">
        <div className="metric-cell">
          <span className="meta-label">Burned forever</span>
          <strong className="stat-val num">{fmtNum(snapshot.flare.burnedTokens)}</strong>
          <span className="meta-label">$PRISM destroyed</span>
        </div>
        <div className="metric-cell">
          <span className="meta-label">Of 1B supply</span>
          <strong className="stat-val num" style={{ color: 'var(--flare-soft)' }}>
            {snapshot.flare.burnedPct.toFixed(3)}%
          </strong>
          <span className="meta-label">permanently gone</span>
        </div>
        <div className="metric-cell">
          <span className="meta-label">Burns executed</span>
          <strong className="stat-val num">{fmtNum(snapshot.flare.burns)}</strong>
          <span className="meta-label">public SPL burns</span>
        </div>
        <div className="metric-cell">
          <span className="meta-label">SOL spent</span>
          <strong className="stat-val num">{fmtSol(snapshot.flare.boughtSol, 2)} SOL</strong>
          <span className="meta-label">market buybacks</span>
        </div>
        <div className="metric-cell">
          <span className="meta-label">Next burn queue</span>
          <strong className="stat-val num">{fmtSol(snapshot.flare.waitingSol, 2)} SOL</strong>
          <span className="meta-label">auto-triggers at min</span>
        </div>
      </section>

      <section className="panel">
        <BurnChart history={snapshot.flare.history} />
      </section>

      <section className="panel">
        <div className="section-head">
          <h2 className="h2">Latest burns</h2>
        </div>
        <LiveFeed
          events={flareEvents}
          emptyText="No burns recorded yet. The first runs as soon as the Flare share hits its minimum threshold."
          limit={12}
        />
      </section>
    </>
  );
}
