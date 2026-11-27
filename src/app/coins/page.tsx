'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useEngine } from '@/lib/engine-context';
import { fmtCompact, fmtSol, fmtUsd, timeAgo } from '@/lib/format';
import { useNow } from '@/lib/use-now';
import { TokenArt } from '@/components/TokenArt';

type SortKey = 'mcap' | 'burned' | 'graduation' | 'newest';
type StatusFilter = 'all' | 'graduated' | 'near';

export default function CoinsPage() {
  const { coins } = useEngine();
  const now = useNow();
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('mcap');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = q
      ? coins.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.symbol.toLowerCase().includes(q) ||
            c.mint.toLowerCase().includes(q),
        )
      : [...coins];

    if (statusFilter === 'graduated') {
      list = list.filter((c) => c.graduated);
    } else if (statusFilter === 'near') {
      list = list.filter((c) => !c.graduated && c.graduationPct >= 60);
    }

    list.sort((a, b) => {
      if (sortBy === 'mcap') return b.marketCapUsd - a.marketCapUsd;
      if (sortBy === 'burned') return b.flareBurnedTokens - a.flareBurnedTokens;
      if (sortBy === 'graduation') return b.graduationPct - a.graduationPct;
      return b.launchedAt - a.launchedAt;
    });
    return list;
  }, [coins, query, sortBy, statusFilter]);

  return (
    <>
      <section className="chamber-head">
        <div className="section-head" style={{ marginBottom: 0 }}>
          <div>
            <h1 className="display-s">Coins</h1>
            <p className="lede" style={{ marginTop: 8 }}>
              Every coin here runs the PRISM engine: its own trading fees burn its supply, find it
              new holders and lock its liquidity. Each coin&apos;s money is kept separate.
            </p>
          </div>
          <Link href="/launch" className="btn btn-primary">
            Launch a coin
          </Link>
        </div>
      </section>

      <div className="toolbar">
        <div className="filter-pills" role="group" aria-label="Filter coins by status">
          {(
            [
              ['all', 'All'],
              ['graduated', 'Graduated'],
              ['near', 'Near graduation'],
            ] as [StatusFilter, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`filter-pill${statusFilter === id ? ' on' : ''}`}
              onClick={() => setStatusFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 10, flex: 1, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          <div className="search-wrap">
            <input
              type="search"
              className="input"
              placeholder="Search name, ticker, or mint…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search launched coins"
            />
          </div>
          <select
            className="select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            aria-label="Sort coins"
          >
            <option value="mcap">Sort: Market cap</option>
            <option value="burned">Sort: Most burned</option>
            <option value="graduation">Sort: Closest to graduation</option>
            <option value="newest">Sort: Newest</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="panel">
          <p className="empty-state">No coins match this filter yet.</p>
        </div>
      ) : (
        <section className="coins-grid">
          {filtered.map((coin) => (
            <Link key={coin.mint} href={`/coin/${coin.mint}`} className="coin-card">
              <div className="coin-card-top">
                <div
                  className="coin-avatar"
                  style={{
                    background: `radial-gradient(circle at 30% 25%, ${coin.accentColor}2e, #0d131e 72%)`,
                    borderColor: 'var(--line-strong)',
                  }}
                >
                  {coin.imageUrl ? (
                    <img src={coin.imageUrl} alt={coin.name} />
                  ) : (
                    <TokenArt seed={coin.symbol} accent={coin.accentColor} size={52} />
                  )}
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
                    <strong style={{ fontSize: 16, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {coin.name}
                    </strong>
                    <span className="num" style={{ fontSize: 13, color: 'var(--ink)' }}>
                      {fmtUsd(coin.marketCapUsd)}
                    </span>
                  </div>
                  <div className="num" style={{ fontSize: 12, color: 'var(--ink-3)', marginTop: 2 }}>
                    ${coin.symbol} · launched {timeAgo(coin.launchedAt, now)}
                  </div>
                </div>
              </div>

              <p className="muted" style={{ fontSize: 13, lineHeight: 1.45 }}>
                {coin.description}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: 'var(--ink-3)' }}>
                  <span>{coin.graduated ? 'Graduated to PumpSwap' : 'Progress to PumpSwap'}</span>
                  <span className="num">{coin.graduationPct.toFixed(1)}%</span>
                </div>
                <div className="progress-track" style={{ height: 6 }}>
                  <div className="progress-fill" style={{ width: `${Math.min(100, coin.graduationPct)}%` }} />
                </div>
              </div>

              <div className="coin-meta-row">
                <div className="coin-mini-stat">
                  <span style={{ color: 'var(--flare-soft)' }}>Burned</span>
                  <strong className="num">{fmtCompact(coin.flareBurnedTokens)}</strong>
                </div>
                <div className="coin-mini-stat">
                  <span style={{ color: 'var(--scatter-soft)' }}>New holders</span>
                  <strong className="num">{coin.scatterWalletsReached.toLocaleString('en-US')}</strong>
                </div>
                <div className="coin-mini-stat">
                  <span style={{ color: 'var(--depth-soft)' }}>Liquidity</span>
                  <strong className="num">{fmtSol(coin.depthFundSol, 2)} SOL</strong>
                </div>
              </div>
            </Link>
          ))}
          <Link href="/launch" className="coin-card coin-card-cta">
            <div className="cta-art" aria-hidden="true">
              <TokenArt seed="YOUR" accent="#EEF2F7" size={54} />
            </div>
            <strong style={{ fontSize: 17 }}>Your coin here</strong>
            <p className="muted" style={{ fontSize: 13, lineHeight: 1.5 }}>
              Launch on pump.fun with the PRISM engine built in. Burns, new holders and locked
              liquidity from your very first trade.
            </p>
            <span className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
              Launch a coin →
            </span>
          </Link>
        </section>
      )}
    </>
  );
}
