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
          <span className="chamber-share share-flare num">1/3 of fees</span>
        </div>
        <p className="lede">
          Supply only goes down. A third of every trading fee buys $PRISM on the open market and
          burns it forever. Every burn is public, so you can check each one on Solscan.
        </p>
      </section>

      <PrismCanvas mode="flare" height={280} />

      <section className="metric-strip">
        <div className="metric-cell">
          <span className="meta-label">Burned forever</span>
          <strong className="stat-val num">{fmtNum(snapshot.flare.burnedTokens)}</strong>
          <span className="meta-label">$PRISM gone for good</span>
        </div>
        <div className="metric-cell">
          <span className="meta-label">Share of supply</span>
          <strong className="stat-val num" style={{ color: 'var(--flare-soft)' }}>
            {snapshot.flare.burnedPct.toFixed(3)}%
          </strong>
          <span className="meta-label">of all 1B $PRISM</span>
        </div>
        <div className="metric-cell">
          <span className="meta-label">Burns so far</span>
          <strong className="stat-val num">{fmtNum(snapshot.flare.burns)}</strong>
          <span className="meta-label">each one on Solscan</span>
        </div>
        <div className="metric-cell">
          <span className="meta-label">SOL spent</span>
          <strong className="stat-val num">{fmtSol(snapshot.flare.boughtSol, 2)} SOL</strong>
          <span className="meta-label">buying $PRISM to burn</span>
        </div>
        <div className="metric-cell">
          <span className="meta-label">Next burn</span>
          <strong className="stat-val num">{fmtSol(snapshot.flare.waitingSol, 2)} SOL</strong>
          <span className="meta-label">saved up, fires automatically</span>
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
          emptyText="No burns yet. The first one fires as soon as enough fees have built up."
          limit={12}
        />
      </section>
    </>
  );
}
