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
import { WalletChecker } from '@/components/WalletChecker';
import { SITE } from '@/lib/site';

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
            No dev wallet. Every trade&apos;s fee is split three ways: a third buys and burns
            $PRISM, a third gives $PRISM to new holders, and a third locks liquidity forever.
          </p>

          <div className="hero-actions">
            <a
              href={`https://pump.fun/coin/${snapshot.mint}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary"
            >
              Buy $PRISM on pump.fun ↗
            </a>
            <CopyCA ca={snapshot.mint} />
            <Link href="/how" className="btn btn-subtle">
              How it works
            </Link>
          </div>
        </div>

        <div className="hero-stage-wrap">
          <PrismCanvas mode="all" graduationPct={snapshot.graduationPct} height={360} />
          <div className="hero-telemetry">
            <div className="tele-cell">
              <span className="meta-label">Fees split so far</span>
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
              <span className="meta-label">New holders reached</span>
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
              <span className="meta-label">Progress to PumpSwap</span>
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
            <span className="pillar-share num">1/3</span>
          </div>
          <div className="pillar-metric">
            <span className="pillar-big num">
              <RollingNumber value={snapshot.flare.burnedTokens} format={(v) => fmtCompact(v)} />
            </span>
            <span className="pillar-unit">
              $PRISM burned forever · {snapshot.flare.burnedPct.toFixed(2)}% of supply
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
            <strong className="pillar-lead">Supply only goes down.</strong> Buys $PRISM and burns
            it. Less supply, every day.
          </p>
        </Link>

        <Link href="/scatter" className="pillar-card pillar-scatter">
          <div className="pillar-top">
            <span className="pillar-name">
              <ScatterIcon size={18} />
              Scatter
            </span>
            <span className="pillar-share num">1/3</span>
          </div>
          <div className="pillar-metric">
            <span className="pillar-big num">
              <RollingNumber
                value={snapshot.scatter.walletsReached}
                format={(v) => Math.round(v).toLocaleString('en-US')}
              />
            </span>
            <span className="pillar-unit">new holders · {retentionPct}% still holding</span>
          </div>
          <div className="mini-bar-wrap" aria-hidden="true">
            <div className="mini-bar-track">
              <div className="mini-bar-fill fill-scatter" style={{ width: `${retentionPct}%` }} />
            </div>
          </div>
          <p className="pillar-desc">
            <strong className="pillar-lead">New holders on autopilot.</strong> Sends free $PRISM to
            real Solana traders. Nothing to claim, no bots.
          </p>
        </Link>

        <Link href="/depth" className="pillar-card pillar-depth">
          <div className="pillar-top">
            <span className="pillar-name">
              <DepthIcon size={18} />
              Depth
            </span>
            <span className="pillar-share num">1/3</span>
          </div>
          <div className="pillar-metric">
            <span className="pillar-big num">
              <RollingNumber value={snapshot.depth.fundSol} format={(v) => `${fmtSol(v, 2)} SOL`} />
            </span>
            <span className="pillar-unit">
              {fmtUsd(depthUsd)} saved for liquidity · {snapshot.graduationPct.toFixed(1)}% to PumpSwap
            </span>
          </div>
          <div className="mini-bar-wrap" aria-hidden="true">
            <div className="mini-bar-track">
              <div className="mini-bar-fill fill-depth" style={{ width: `${snapshot.graduationPct}%` }} />
            </div>
          </div>
          <p className="pillar-desc">
            <strong className="pillar-lead">Liquidity nobody can pull.</strong> Saved up now, locked
            forever the moment $PRISM graduates to PumpSwap.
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
              <span>Supply never shrinks, so nothing is buying the chart</span>
            </li>
            <li>
              <span className="num" style={{ color: 'var(--ink-3)' }}>✕</span>
              <span>New holders only come from paid KOLs and shilling</span>
            </li>
            <li>
              <span className="num" style={{ color: 'var(--ink-3)' }}>✕</span>
              <span>Nothing adds to liquidity after graduation</span>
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
                <strong style={{ color: 'var(--ink)' }}>0% to the dev.</strong> About 5% covers Solana
                fees and rent; the rest goes to the three below
              </span>
            </li>
            <li>
              <span className="num" style={{ color: 'var(--flare-soft)' }}>✓</span>
              <span>
                <strong style={{ color: 'var(--ink)' }}>Flare (1/3)</strong> buys $PRISM and burns
                it forever
              </span>
            </li>
            <li>
              <span className="num" style={{ color: 'var(--scatter-soft)' }}>✓</span>
              <span>
                <strong style={{ color: 'var(--ink)' }}>Scatter (1/3)</strong> gives free $PRISM to
                active Solana traders
              </span>
            </li>
            <li>
              <span className="num" style={{ color: 'var(--depth-soft)' }}>✓</span>
              <span>
                <strong style={{ color: 'var(--ink)' }}>Depth (1/3)</strong> locks liquidity so it
                can never be pulled
              </span>
            </li>
          </ul>
        </div>
      </section>

      <VolumeSimulator />

      <WalletChecker
        compact
        title="Got free $PRISM yet?"
        intro="Scatter sends $PRISM to active Solana traders every few minutes. Paste your address to see if you’ve had a drop, or if you’re next in line."
      />

      <section className="editorial-section">
        <div className="section-head">
          <div>
            <h2 className="h2">Happening now</h2>
            <p className="muted" style={{ marginTop: 2 }}>
              Every burn, holder drop and liquidity top-up, the moment it lands on Solana.
            </p>
          </div>
          <Link href="/transparency" className="text-link">
            Check every SOL →
          </Link>
        </div>
        <LiveFeed events={snapshot.feed} limit={8} />
      </section>

      <section className="launcher-band" aria-label="Launch your own coin">
        <div className="launcher-copy">
          <span className="meta-label">For coin creators</span>
          <h2 className="h2">Launching a coin? Give it the same engine.</h2>
          <p className="muted">
            Launch on pump.fun through PRISM and your coin&apos;s own trading burns its supply,
            finds it new holders and locks its liquidity. No dev wallet to explain, nothing to
            run yourself.
          </p>
        </div>
        <ul className="launcher-points">
          <li>
            <FlareIcon size={16} /> Burns your supply every day
          </li>
          <li>
            <ScatterIcon size={16} /> Finds you real holders
          </li>
          <li>
            <DepthIcon size={16} /> Locks liquidity nobody can pull
          </li>
        </ul>
        <div className="launcher-actions">
          <Link href="/launch" className="btn btn-primary">
            Launch a coin
          </Link>
          <Link href="/coins" className="btn btn-subtle">
            See live coins
          </Link>
        </div>
      </section>

      <section className="closing-cta" aria-label="Buy $PRISM">
        <h2 className="display-s">Every trade makes $PRISM scarcer.</h2>
        <p className="lede">
          Burns, new holders and locked liquidity, around the clock. Get in before the next burn.
        </p>
        <div className="hero-actions closing-actions">
          <a
            href={`https://pump.fun/coin/${snapshot.mint}`}
            target="_blank"
            rel="noreferrer"
            className="btn btn-primary"
          >
            Buy $PRISM on pump.fun ↗
          </a>
          <CopyCA ca={snapshot.mint} />
          {SITE.xUrl ? (
            <a href={SITE.xUrl} target="_blank" rel="noreferrer" className="btn btn-subtle">
              Follow on X ↗
            </a>
          ) : null}
          {SITE.telegramUrl ? (
            <a href={SITE.telegramUrl} target="_blank" rel="noreferrer" className="btn btn-subtle">
              Join Telegram ↗
            </a>
          ) : null}
        </div>
      </section>
    </>
  );
}
