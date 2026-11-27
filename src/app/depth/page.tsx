'use client';

import React from 'react';
import { useEngine } from '@/lib/engine-context';
import { fmtNum, fmtSol, fmtUsd } from '@/lib/format';
import { DepthIcon } from '@/components/PrismLogo';
import { PrismCanvas } from '@/components/PrismCanvas';
import { LiveFeed } from '@/components/LiveFeed';

export default function DepthPage() {
  const { snapshot } = useEngine();
  const depthEvents = snapshot.feed.filter((e) => e.channel === 'depth');
  const fundUsd = snapshot.depth.fundSol * snapshot.solPriceUsd;

  return (
    <>
      <section className="chamber-head">
        <div className="chamber-title-row">
          <DepthIcon size={28} />
          <h1 className="display-s">Depth</h1>
          <span className="chamber-share share-depth num">1/3 of fees</span>
        </div>
        <p className="lede">
          Liquidity nobody can pull. A third of every trading fee is saved as SOL while $PRISM is on
          pump.fun. When it graduates to PumpSwap, all of it goes into the pool and is locked
          forever, so no one, not even the team, can ever take it out.
        </p>
      </section>

      <PrismCanvas mode="depth" graduationPct={snapshot.graduationPct} height={280} />

      <section className="panel grad-box">
        <div className="grad-top">
          <div>
            <h2 className="h2">Progress to PumpSwap</h2>
            <p className="muted" style={{ marginTop: 4 }}>
              {snapshot.graduated
                ? 'Graduated. New Depth fees now go straight into locked PumpSwap liquidity.'
                : 'Still on pump.fun. The saved SOL goes into the PumpSwap pool automatically at 100%, a bit at a time so the price stays steady.'}
            </p>
          </div>
          <strong className="num" style={{ fontSize: 22, color: 'var(--depth-soft)' }}>
            {snapshot.graduationPct.toFixed(1)}%
          </strong>
        </div>
        <div className="progress-track" role="progressbar" aria-valuenow={snapshot.graduationPct} aria-valuemin={0} aria-valuemax={100}>
          <div className="progress-fill" style={{ width: `${Math.min(100, snapshot.graduationPct)}%` }} />
        </div>
      </section>

      <section className="metric-strip">
        <div className="metric-cell">
          <span className="meta-label">Saved for liquidity</span>
          <strong className="stat-val num" style={{ color: 'var(--depth-soft)' }}>
            {fmtSol(snapshot.depth.fundSol, 2)} SOL
          </strong>
          <span className="meta-label">{fmtUsd(fundUsd)} waiting to lock</span>
        </div>
        <div className="metric-cell">
          <span className="meta-label">SOL locked in pool</span>
          <strong className="stat-val num">{fmtSol(snapshot.depth.depositedSol, 2)} SOL</strong>
          <span className="meta-label">starts at graduation</span>
        </div>
        <div className="metric-cell">
          <span className="meta-label">$PRISM locked in pool</span>
          <strong className="stat-val num">{fmtNum(snapshot.depth.tokensDeposited)}</strong>
          <span className="meta-label">paired with the SOL</span>
        </div>
        <div className="metric-cell">
          <span className="meta-label">Liquidity locks</span>
          <strong className="stat-val num">{fmtNum(snapshot.depth.deposits)}</strong>
          <span className="meta-label">can never be pulled</span>
        </div>
      </section>

      <section className="panel">
        <div className="section-head">
          <h2 className="h2">Latest liquidity activity</h2>
        </div>
        <LiveFeed
          events={depthEvents}
          emptyText="Nothing yet. Saved SOL and locked liquidity will show up here."
          limit={12}
        />
      </section>
    </>
  );
}
