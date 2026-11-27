'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useEngine } from '@/lib/engine-context';
import { fmtCompact, fmtSol, fmtUsd } from '@/lib/format';
import { Channel } from '@/lib/types';
import { CopyCA } from '@/components/CopyCA';
import { PrismCanvas } from '@/components/PrismCanvas';
import { DepthIcon, FlareIcon, ScatterIcon } from '@/components/PrismLogo';
import { RollingNumber } from '@/components/RollingNumber';
import { VolumeSimulator } from '@/components/VolumeSimulator';
import { LiveFeed } from '@/components/LiveFeed';

export default function OverviewPage() {
  const { snapshot, subscribePulse } = useEngine();
  const [lastPulse, setLastPulse] = useState<{ ch: Channel; id: number } | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const unsub = subscribePulse((ch) => {
      setLastPulse({ ch, id: Date.now() });
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => setLastPulse(null), 2400);
    });
    return () => {
      unsub();
      if (timer) clearTimeout(timer);
    };
  }, [subscribePulse]);

  const retentionPct = snapshot.scatter.walletsReached
    ? Math.round((snapshot.scatter.stillHolding / snapshot.scatter.walletsReached) * 100)
    : 0;
  const grossUsd = snapshot.fees.grossSol * snapshot.solPriceUsd;
  const depthUsd = snapshot.depth.fundSol * snapshot.solPriceUsd;

  return (
    <>
      <section className="hero-banner">
        <div className="hero-copy">
          <h1 className="display">
            One fee.
            <br />
            Refracted three ways.
          </h1>
          <p className="lede">
            Zero dev take. Every trade automatically buys &amp; burns supply, seeds active Solana
            traders, and locks permanent liquidity — on-chain, nonstop.
          </p>

          <div className="hero-actions">
            <CopyCA ca={snapshot.mint} />
            <a
              href={`https://pump.fun/coin/${snapshot.mint}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary"
            >
              Buy on pump.fun ↗
            </a>
            <Link href="/launch" className="btn btn-subtle">
              Launch a coin
            </Link>
          </div>
        </div>

        <div className="hero-stage-wrap">
          <PrismCanvas mode="all" graduationPct={snapshot.graduationPct} height={360} />
          <div className="hero-telemetry">
            <div className="tele-cell">
              <span className="meta-label">Fees refracted</span>
              <strong className={`num${lastPulse ? ' flash-white' : ''}`}>
                <RollingNumber value={snapshot.fees.grossSol} format={(v) => `${fmtSol(v, 2)} SOL`} />
                <span className="meta-label" style={{ display: 'inline', marginLeft: 6 }}>
                  ({fmtUsd(grossUsd)})
                </span>
              </strong>
            </div>
            <div className="tele-cell">
              <span className="meta-label">Supply burned</span>
              <strong
                className={`num${lastPulse?.ch === 'flare' ? ' flash-flare' : ''}`}
                style={{ color: 'var(--flare-soft)' }}
              >
                <RollingNumber value={snapshot.flare.burnedPct} format={(v) => `${v.toFixed(2)}%`} />
              </strong>
            </div>
            <div className="tele-cell">
              <span className="meta-label">Traders reached</span>
              <strong
                className={`num${lastPulse?.ch === 'scatter' ? ' flash-scatter' : ''}`}
                style={{ color: 'var(--scatter-soft)' }}
              >
                <RollingNumber
                  value={snapshot.scatter.walletsReached}
                  format={(v) => Math.round(v).toLocaleString('en-US')}
                />
              </strong>
            </div>
            <div className="tele-cell">
              <span className="meta-label">Graduation</span>
              <strong
                className={`num${lastPulse?.ch === 'depth' ? ' flash-depth' : ''}`}
                style={{ color: 'var(--depth-soft)' }}
              >
                <RollingNumber value={snapshot.graduationPct} format={(v) => `${v.toFixed(1)}%`} />
              </strong>
            </div>
          </div>
        </div>
      </section>

      <section className="pillars" aria-label="Three refraction channels">
        <Link href="/flare" className="pillar-card pillar-flare">
          <div className="pillar-top">
            <span className="pillar-name">
              <FlareIcon size={18} />
              Flare
            </span>
            <span className="pillar-share num">{snapshot.shares.flare}%</span>
          </div>
          <div className="pillar-metric">
            <span className="pillar-big num">
              <RollingNumber value={snapshot.flare.burnedTokens} format={(v) => fmtCompact(v)} />
            </span>
            <span className="pillar-unit">
              $PRISM burned · {snapshot.flare.burnedPct.toFixed(2)}% of supply
            </span>
          </div>
          <svg viewBox="0 0 180 28" className="mini-viz" aria-hidden="true">
            <path
              d="M2 25 L34 22 L64 18 L96 14 L126 10 L154 6 L178 2"
              fill="none"
              stroke="#FF5A26"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M2 25 L34 22 L64 18 L96 14 L126 10 L154 6 L178 2 L178 28 L2 28 Z"
              fill="rgba(255,90,38,0.14)"
            />
          </svg>
          <p className="pillar-desc">
            <strong className="pillar-lead">Supply only goes down.</strong> Buys $PRISM off the
            chart and burns it permanently.
          </p>
        </Link>

        <Link href="/scatter" className="pillar-card pillar-scatter">
          <div className="pillar-top">
            <span className="pillar-name">
              <ScatterIcon size={18} />
              Scatter
            </span>
            <span className="pillar-share num">{snapshot.shares.scatter}%</span>
          </div>
          <div className="pillar-metric">
            <span className="pillar-big num">
              <RollingNumber
                value={snapshot.scatter.walletsReached}
                format={(v) => Math.round(v).toLocaleString('en-US')}
              />
            </span>
            <span className="pillar-unit">new wallets reached · {retentionPct}% holding</span>
          </div>
          <div className="mini-bar-wrap" aria-hidden="true">
            <div className="mini-bar-track">
              <div className="mini-bar-fill fill-scatter" style={{ width: `${retentionPct}%` }} />
            </div>
          </div>
          <p className="pillar-desc">
            <strong className="pillar-lead">New holders on autopilot.</strong> Drops $PRISM straight
            into active Solana wallets — no claiming, no bots.
          </p>
        </Link>

        <Link href="/depth" className="pillar-card pillar-depth">
          <div className="pillar-top">
            <span className="pillar-name">
              <DepthIcon size={18} />
              Depth
            </span>
            <span className="pillar-share num">{snapshot.shares.depth}%</span>
          </div>
          <div className="pillar-metric">
            <span className="pillar-big num">
              <RollingNumber value={snapshot.depth.fundSol} format={(v) => `${fmtSol(v, 2)} SOL`} />
            </span>
            <span className="pillar-unit">
              {fmtUsd(depthUsd)} LP reserve · {snapshot.graduationPct.toFixed(1)}% to PumpSwap
            </span>
          </div>
          <div className="mini-bar-wrap" aria-hidden="true">
            <div className="mini-bar-track">
              <div className="mini-bar-fill fill-depth" style={{ width: `${snapshot.graduationPct}%` }} />
            </div>
          </div>
          <p className="pillar-desc">
            <strong className="pillar-lead">A floor nobody can rug.</strong> Builds a SOL reserve
            until graduation, then locks PumpSwap LP and burns the keys.
          </p>
        </Link>
      </section>

      {/* Typical pump.fun coin vs PRISM coin contrast */}
      <section className="compare-grid" aria-label="Comparison">
        <div className="compare-card">
          <span className="meta-label">Typical pump.fun coin</span>
          <h2 className="h2" style={{ color: 'var(--ink-2)' }}>
            Fees leak out to a dev wallet
          </h2>
          <ul className="compare-list">
            <li>
              <span className="num" style={{ color: 'var(--ink-3)' }}>✕</span>
              <span>Creator fees accumulate in a private wallet</span>
            </li>
            <li>
              <span className="num" style={{ color: 'var(--ink-3)' }}>✕</span>
              <span>1B supply stays flat — zero automated buyback pressure</span>
            </li>
            <li>
              <span className="num" style={{ color: 'var(--ink-3)' }}>✕</span>
              <span>Holder growth relies on paid KOLs or manual promos</span>
            </li>
            <li>
              <span className="num" style={{ color: 'var(--ink-3)' }}>✕</span>
              <span>No built-in LP reinforcement after graduation</span>
            </li>
          </ul>
        </div>

        <div className="compare-card prism-win">
          <span className="meta-label" style={{ color: 'var(--scatter-soft)' }}>
            PRISM coin
          </span>
          <h2 className="h2">Every trade fuels the chart</h2>
          <ul className="compare-list">
            <li>
              <span className="num" style={{ color: 'var(--ok)' }}>✓</span>
              <span>
                <strong style={{ color: 'var(--ink)' }}>0% dev take</strong> — 100% of net creator
                fees stay on-chain
              </span>
            </li>
            <li>
              <span className="num" style={{ color: 'var(--flare-soft)' }}>✓</span>
              <span>
                <strong style={{ color: 'var(--ink)' }}>33.33% Flare</strong> buys off the market
                &amp; permanently SPL-burns supply
              </span>
            </li>
            <li>
              <span className="num" style={{ color: 'var(--scatter-soft)' }}>✓</span>
              <span>
                <strong style={{ color: 'var(--ink)' }}>33.34% Scatter</strong> drops starter
                positions to active Solana traders
              </span>
            </li>
            <li>
              <span className="num" style={{ color: 'var(--depth-soft)' }}>✓</span>
              <span>
                <strong style={{ color: 'var(--ink)' }}>33.33% Depth</strong> locks PumpSwap LP
                &amp; burns LP tokens atomically
              </span>
            </li>
          </ul>
        </div>
      </section>

      <VolumeSimulator />

      <section className="editorial-section">
        <div className="section-head">
          <div>
            <h2 className="h2">Live refractions</h2>
            <p className="muted" style={{ marginTop: 2 }}>
              Every burn, wallet drop, and LP reserve update as it settles on Solana.
            </p>
          </div>
          <Link href="/transparency" className="text-link">
            Verify every SOL →
          </Link>
        </div>
        <LiveFeed events={snapshot.feed} limit={8} />
      </section>
    </>
  );
}
