'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEngine } from '@/lib/engine-context';
import { fmtCompact, fmtSol, fmtUsd, timeAgo } from '@/lib/format';
import { useNow } from '@/lib/use-now';
import { TokenArt } from '@/components/TokenArt';
import { CopyCA } from '@/components/CopyCA';
import { PrismCanvas } from '@/components/PrismCanvas';
import { DepthIcon, FlareIcon, ScatterIcon } from '@/components/PrismLogo';
import { LiveFeed } from '@/components/LiveFeed';

export default function CoinDetailPage() {
  const params = useParams<{ mint: string }>();
  const { coins } = useEngine();
  const now = useNow();
  const coin = coins.find((c) => c.mint === params.mint);

  if (!coin) {
    return (
      <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h1 className="display-s">Coin not found</h1>
        <p className="muted">We couldn&apos;t find a PRISM coin at this address.</p>
        <div>
          <Link href="/coins" className="text-link">
            ← Back to all coins
          </Link>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="chamber-head">
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div className="coin-avatar" style={{ width: 62, height: 62, fontSize: 20 }}>
            {coin.imageUrl ? (
              <img src={coin.imageUrl} alt={coin.name} />
            ) : (
              <TokenArt seed={coin.symbol} accent={coin.accentColor} size={60} />
            )}
          </div>
          <div>
            <h1 className="display-s">{coin.name}</h1>
            <p className="muted num" style={{ marginTop: 4 }}>
              ${coin.symbol} · {fmtUsd(coin.marketCapUsd)} market cap · launched {timeAgo(coin.launchedAt, now)}
            </p>
          </div>
        </div>
        <p className="lede">{coin.description}</p>
        <div className="hero-actions">
          <CopyCA ca={coin.mint} />
          <a
            href={`https://pump.fun/coin/${coin.mint}`}
            target="_blank"
            rel="noreferrer"
            className="btn btn-primary"
          >
            Trade on pump.fun ↗
          </a>
          {coin.twitter ? (
            <a href={coin.twitter} target="_blank" rel="noreferrer" className="btn btn-subtle">
              X ↗
            </a>
          ) : null}
          {coin.telegram ? (
            <a href={coin.telegram} target="_blank" rel="noreferrer" className="btn btn-subtle">
              Telegram ↗
            </a>
          ) : null}
          {coin.website ? (
            <a href={coin.website} target="_blank" rel="noreferrer" className="btn btn-subtle">
              Website ↗
            </a>
          ) : null}
        </div>
      </section>

      <PrismCanvas mode="all" graduationPct={coin.graduationPct} height={280} />

      <section className="pillars">
        <div className="pillar-card pillar-flare">
          <div className="pillar-top">
            <span className="pillar-name">
              <FlareIcon size={18} />
              Flare
            </span>
            <span className="pillar-share num">1/3</span>
          </div>
          <div className="pillar-metric">
            <span className="pillar-big num">{fmtCompact(coin.flareBurnedTokens)}</span>
            <span className="pillar-unit">
              ${coin.symbol} burned forever ({coin.flareBurnedPct}% of supply)
            </span>
          </div>
        </div>

        <div className="pillar-card pillar-scatter">
          <div className="pillar-top">
            <span className="pillar-name">
              <ScatterIcon size={18} />
              Scatter
            </span>
            <span className="pillar-share num">1/3</span>
          </div>
          <div className="pillar-metric">
            <span className="pillar-big num">{coin.scatterWalletsReached.toLocaleString('en-US')}</span>
            <span className="pillar-unit">new holders reached</span>
          </div>
        </div>

        <div className="pillar-card pillar-depth">
          <div className="pillar-top">
            <span className="pillar-name">
              <DepthIcon size={18} />
              Depth
            </span>
            <span className="pillar-share num">1/3</span>
          </div>
          <div className="pillar-metric">
            <span className="pillar-big num">{fmtSol(coin.depthFundSol, 2)} SOL</span>
            <span className="pillar-unit">
              {coin.graduated ? 'locked in PumpSwap liquidity' : `saved · ${coin.graduationPct}% to PumpSwap`}
            </span>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="section-head">
          <h2 className="h2">Happening now</h2>
          <Link href="/coins" className="text-link">
            All coins →
          </Link>
        </div>
        <LiveFeed events={coin.feed} limit={10} />
      </section>
    </>
  );
}
