'use client';

import React from 'react';
import Link from 'next/link';
import { useEngine } from '@/lib/engine-context';
import { IS_LIVE, SITE } from '@/lib/site';
import { CopyCA } from '@/components/CopyCA';
import { PrismCanvas } from '@/components/PrismCanvas';
import { DepthIcon, FlareIcon, ScatterIcon } from '@/components/PrismLogo';
import { VolumeSimulator } from '@/components/VolumeSimulator';
import { LiveFeed } from '@/components/LiveFeed';

export default function OverviewPage() {
  const { snapshot } = useEngine();

  return (
    <>
      <section className="hero-banner">
        <div className="hero-copy">
          {!IS_LIVE ? (
            <span className="prelaunch-badge">
              <span className="live-dot" /> Launching soon · Be one of the first
            </span>
          ) : null}
          <h1 className="display">
            One fee.
            <br />
            Refracted three ways.
          </h1>
          <p className="lede">
            A pump.fun launchpad with no dev wallet. Every trade&apos;s fee is split three ways: a
            third buys and burns the coin, a third gives it to new holders, and a third locks
            liquidity forever.
          </p>

          <div className="hero-actions">
            {IS_LIVE ? (
              <>
                <a
                  href={`https://pump.fun/coin/${snapshot.mint}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary"
                >
                  Buy $PRISM on pump.fun ↗
                </a>
                <CopyCA ca={snapshot.mint} />
              </>
            ) : (
              <Link href="/launch" className="btn btn-primary">
                Be the first to launch
              </Link>
            )}
            <Link href="/how" className="btn btn-subtle">
              How it works
            </Link>
            {!IS_LIVE && SITE.xUrl ? (
              <a href={SITE.xUrl} target="_blank" rel="noreferrer" className="btn btn-subtle">
                Follow for launch day ↗
              </a>
            ) : null}
          </div>
        </div>

        <div className="hero-stage-wrap">
          <PrismCanvas mode="all" height={360} />
          <div className="hero-telemetry">
            <div className="tele-cell">
              <span className="meta-label">The fee</span>
              <strong>Every buy and sell</strong>
            </div>
            <div className="tele-cell">
              <span className="meta-label" style={{ color: 'var(--flare-soft)' }}>
                Flare · 1/3
              </span>
              <strong>Buy and burn</strong>
            </div>
            <div className="tele-cell">
              <span className="meta-label" style={{ color: 'var(--scatter-soft)' }}>
                Scatter · 1/3
              </span>
              <strong>Free drops to traders</strong>
            </div>
            <div className="tele-cell">
              <span className="meta-label" style={{ color: 'var(--depth-soft)' }}>
                Depth · 1/3
              </span>
              <strong>Locked liquidity</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="pillars" aria-label="Where each third goes">
        <Link href="/flare" className="pillar-card pillar-flare">
          <div className="pillar-top">
            <span className="pillar-name">
              <FlareIcon size={18} />
              Flare
            </span>
            <span className="pillar-share num">1/3</span>
          </div>
          <div className="pillar-metric">
            <span className="pillar-big">Buy + burn</span>
            <span className="pillar-unit">burns start with the first trade</span>
          </div>
          <p className="pillar-desc">
            <strong className="pillar-lead">Supply only goes down.</strong> Buys the coin on the
            market and burns it forever. Less supply, every day.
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
            <span className="pillar-big">Free drops</span>
            <span className="pillar-unit">to real Solana traders, from day one</span>
          </div>
          <p className="pillar-desc">
            <strong className="pillar-lead">New holders on autopilot.</strong> Sends the coin, free,
            to active traders who don&apos;t hold it yet. Nothing to claim, no bots.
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
            <span className="pillar-big">Locked LP</span>
            <span className="pillar-unit">saved up, then locked at graduation</span>
          </div>
          <p className="pillar-desc">
            <strong className="pillar-lead">Liquidity nobody can pull.</strong> Saved as SOL on
            pump.fun, then locked in the PumpSwap pool forever the moment the coin graduates.
          </p>
        </Link>
      </section>

      <section className="compare-grid" aria-label="Comparison">
        <div className="compare-card">
          <span className="meta-label">Typical pump.fun coin</span>
          <h2 className="h2" style={{ color: 'var(--ink-2)' }}>
            Fees leak out to a dev wallet
          </h2>
          <ul className="compare-list">
            <li>
              <span className="num" style={{ color: 'var(--ink-3)' }}>✕</span>
              <span>Creator fees pile up in a private wallet</span>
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
                <strong style={{ color: 'var(--ink)' }}>Flare (1/3)</strong> buys the coin and burns
                it forever
              </span>
            </li>
            <li>
              <span className="num" style={{ color: 'var(--scatter-soft)' }}>✓</span>
              <span>
                <strong style={{ color: 'var(--ink)' }}>Scatter (1/3)</strong> gives it free to active
                Solana traders
              </span>
            </li>
            <li>
              <span className="num" style={{ color: 'var(--depth-soft)' }}>✓</span>
              <span>
                <strong style={{ color: 'var(--ink)' }}>Depth (1/3)</strong> locks liquidity so it can
                never be pulled
              </span>
            </li>
          </ul>
        </div>
      </section>

      <VolumeSimulator />

      {IS_LIVE ? (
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
          <LiveFeed
            events={snapshot.feed}
            limit={8}
            emptyText="Nothing yet. The first burn happens on the first trade."
          />
        </section>
      ) : null}

      <section className="launcher-band" aria-label="Be the first to launch">
        <div className="launcher-copy">
          <span className="meta-label">For coin creators</span>
          <h2 className="h2">Be the first coin on PRISM.</h2>
          <p className="muted">
            There are no coins on PRISM yet. Launch first and yours is the one everyone sees: its
            own trading burns its supply, finds it new holders and locks its liquidity, from the
            very first trade. No dev wallet to explain, nothing to run yourself.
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
            Be the first to launch
          </Link>
          <Link href="/how" className="btn btn-subtle">
            How it works
          </Link>
        </div>
      </section>

      <section className="closing-cta" aria-label="Get in early">
        <h2 className="display-s">
          {IS_LIVE ? 'Every trade makes $PRISM scarcer.' : 'Day one only happens once.'}
        </h2>
        <p className="lede">
          {IS_LIVE
            ? 'Burns, new holders and locked liquidity, around the clock. Get in before the next burn.'
            : 'The first coin on PRISM gets every eye on the launchpad. Burns, new holders and locked liquidity start with its very first trade.'}
        </p>
        <div className="hero-actions closing-actions">
          {IS_LIVE ? (
            <>
              <a
                href={`https://pump.fun/coin/${snapshot.mint}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary"
              >
                Buy $PRISM on pump.fun ↗
              </a>
              <CopyCA ca={snapshot.mint} />
            </>
          ) : (
            <Link href="/launch" className="btn btn-primary">
              Be the first to launch
            </Link>
          )}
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
