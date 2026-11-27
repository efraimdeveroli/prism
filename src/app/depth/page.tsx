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
          <span className="chamber-share share-depth num">{snapshot.shares.depth}%</span>
        </div>
        <p className="lede">
          A floor nobody can rug. The Depth third builds a SOL reserve while on the bonding curve —
          then pours into PumpSwap at graduation and burns the LP keys in the exact same
          transaction.
        </p>
      </section>

      <PrismCanvas mode="depth" graduationPct={snapshot.graduationPct} height={280} />

      <section className="panel grad-box">
        <div className="grad-top">
          <div>
            <h2 className="h2">Bonding curve → PumpSwap graduation</h2>
            <p className="muted" style={{ marginTop: 4 }}>
              {snapshot.graduated
                ? 'Graduated — Depth fees now stream directly into permanently locked PumpSwap LP.'
                : 'On the bonding curve — Depth SOL is reserved and poured in tranches automatically at 100%.'}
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
          <span className="meta-label">LP fund reserved</span>
          <strong className="stat-val num" style={{ color: 'var(--depth-soft)' }}>
            {fmtSol(snapshot.depth.fundSol, 2)} SOL
          </strong>
          <span className="meta-label">{fmtUsd(fundUsd)} ready</span>
        </div>
        <div className="metric-cell">
          <span className="meta-label">SOL added to pool</span>
          <strong className="stat-val num">{fmtSol(snapshot.depth.depositedSol, 2)} SOL</strong>
          <span className="meta-label">post-graduation</span>
        </div>
        <div className="metric-cell">
          <span className="meta-label">$PRISM paired</span>
          <strong className="stat-val num">{fmtNum(snapshot.depth.tokensDeposited)}</strong>
          <span className="meta-label">deposited to pool</span>
        </div>
        <div className="metric-cell">
          <span className="meta-label">LP burns</span>
          <strong className="stat-val num">{fmtNum(snapshot.depth.deposits)}</strong>
          <span className="meta-label">100% unpullable</span>
        </div>
      </section>

      <section className="panel">
        <div className="section-head">
          <h2 className="h2">Depth activity</h2>
        </div>
        <LiveFeed
          events={depthEvents}
          emptyText="No Depth activity yet. Reserved SOL and post-graduation LP deposits appear here."
          limit={12}
        />
      </section>
    </>
  );
}
