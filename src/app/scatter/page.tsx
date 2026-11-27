'use client';

import React, { useState } from 'react';
import { SAMPLE_WALLETS, useEngine } from '@/lib/engine-context';
import { fmtNum, fmtSol, shortAddr, timeAgo } from '@/lib/format';
import { WalletCheckResult } from '@/lib/types';
import { ScatterIcon } from '@/components/PrismLogo';
import { PrismCanvas } from '@/components/PrismCanvas';
import { LiveFeed } from '@/components/LiveFeed';

export default function ScatterPage() {
  const { snapshot, checkWallet } = useEngine();
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<WalletCheckResult | null>(null);

  const scatterEvents = snapshot.feed.filter((e) => e.channel === 'scatter');
  const retentionPct = snapshot.scatter.walletsReached
    ? ((snapshot.scatter.stillHolding / snapshot.scatter.walletsReached) * 100).toFixed(1)
    : '0';

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setResult(checkWallet(query));
  };

  const sampleKeys = Object.keys(SAMPLE_WALLETS);

  return (
    <>
      <section className="chamber-head">
        <div className="chamber-title-row">
          <ScatterIcon size={28} />
          <h1 className="display-s">Scatter</h1>
          <span className="chamber-share share-scatter num">{snapshot.shares.scatter}%</span>
        </div>
        <p className="lede">
          New holders on autopilot. The Scatter third buys $PRISM and drops it straight into active
          Solana traders&apos; wallets who don&apos;t hold yet — no claiming, no bots, one drop per
          wallet.
        </p>
      </section>

      <PrismCanvas mode="scatter" height={280} />

      <section className="metric-strip">
        <div className="metric-cell">
          <span className="meta-label">Wallets reached</span>
          <strong className="stat-val num" style={{ color: 'var(--scatter-soft)' }}>
            {fmtNum(snapshot.scatter.walletsReached)}
          </strong>
          <span className="meta-label">unique traders</span>
        </div>
        <div className="metric-cell">
          <span className="meta-label">Still holding</span>
          <strong className="stat-val num">{fmtNum(snapshot.scatter.stillHolding)}</strong>
          <span className="meta-label">{retentionPct}% retention</span>
        </div>
        <div className="metric-cell">
          <span className="meta-label">Total holders</span>
          <strong className="stat-val num">{fmtNum(snapshot.scatter.holdersNow)}</strong>
          <span className="meta-label">on-chain accounts</span>
        </div>
        <div className="metric-cell">
          <span className="meta-label">Traders in queue</span>
          <strong className="stat-val num">{fmtNum(snapshot.scatter.queueCount)}</strong>
          <span className="meta-label">active &amp; eligible</span>
        </div>
        <div className="metric-cell">
          <span className="meta-label">SOL spent</span>
          <strong className="stat-val num">{fmtSol(snapshot.scatter.boughtSol, 2)} SOL</strong>
          <span className="meta-label">Scatter buybacks</span>
        </div>
      </section>

      <section className="panel">
        <h2 className="h2">Did PRISM find your wallet?</h2>
        <p className="muted" style={{ marginTop: 4 }}>
          Paste any Solana address to see if Scatter already dropped $PRISM into it — or if
          you&apos;re next in line.
        </p>
        <form onSubmit={handleCheck} className="check-form">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Paste a Solana wallet address..."
            className="input num"
            aria-label="Solana wallet address"
          />
          <button type="submit" className="btn btn-primary">
            Check
          </button>
        </form>

        <div className="sample-row">
          <span>Try sample:</span>
          {sampleKeys.map((addr, idx) => (
            <button
              key={addr}
              type="button"
              className="sample-chip num"
              onClick={() => {
                setQuery(addr);
                setResult(checkWallet(addr));
              }}
            >
              {idx === 0 ? 'Delivered · ' : 'Queued · '}
              {shortAddr(addr, 4, 4)}
            </button>
          ))}
        </div>

        {result ? (
          <div className={`check-result${result.received ? ' ok' : ''}`}>
            {result.received ? (
              <>
                <strong style={{ color: 'var(--ok)' }}>
                  ✓ Delivered {fmtNum(result.amountTokens ?? 0)} $PRISM
                </strong>
                <span className="muted">
                  Sent {result.receivedAt ? timeAgo(result.receivedAt, result.receivedAt + 2_280_000) : 'recently'} · Status:{' '}
                  {result.stillHolding ? 'Still holding' : 'Transferred / sold'}
                </span>
                {result.tx ? (
                  <a
                    href={`https://solscan.io/tx/${result.tx}`}
                    target="_blank"
                    rel="noreferrer"
                    className="tx-link num"
                  >
                    Tx: {shortAddr(result.tx, 8, 8)} ↗
                  </a>
                ) : null}
              </>
            ) : (
              <>
                <strong>{result.inQueue ? 'In Scatter queue' : 'Not yet delivered'}</strong>
                <span className="muted">{result.reason}</span>
              </>
            )}
          </div>
        ) : null}
      </section>

      <section className="panel">
        <div className="section-head">
          <h2 className="h2">Latest deliveries</h2>
        </div>
        <LiveFeed
          events={scatterEvents}
          emptyText="No deliveries yet. They start as soon as the Scatter share can fund a round."
          limit={12}
        />
      </section>
    </>
  );
}
