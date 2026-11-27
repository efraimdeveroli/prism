'use client';

import React, { useState } from 'react';
import { SAMPLE_WALLETS, useEngine } from '@/lib/engine-context';
import { fmtNum, shortAddr, timeAgo } from '@/lib/format';
import { WalletCheckResult } from '@/lib/types';
import { useNow } from '@/lib/use-now';

interface WalletCheckerProps {
  title?: string;
  intro?: string;
  compact?: boolean;
}

export function WalletChecker({
  title = 'Did PRISM find your wallet?',
  intro = 'Paste your Solana address to see if you already got free $PRISM, or if you’re in line for the next drop.',
  compact = false,
}: WalletCheckerProps) {
  const { checkWallet } = useEngine();
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<WalletCheckResult | null>(null);
  const now = useNow();

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setResult(checkWallet(query));
  };

  const sampleKeys = Object.keys(SAMPLE_WALLETS);

  return (
    <section className={`panel wallet-checker${compact ? ' wallet-checker-compact' : ''}`}>
      <h2 className="h2">{title}</h2>
      <p className="muted" style={{ marginTop: 4 }}>
        {intro}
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
          Check my wallet
        </button>
      </form>

      <div className="sample-row">
        <span>Try an example:</span>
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
            {idx === 0 ? 'Got a drop · ' : 'In line · '}
            {shortAddr(addr, 4, 4)}
          </button>
        ))}
      </div>

      {result ? (
        <div className={`check-result${result.received ? ' ok' : ''}`}>
          {result.received ? (
            <>
              <strong style={{ color: 'var(--ok)' }}>
                ✓ You got {fmtNum(result.amountTokens ?? 0)} free $PRISM
              </strong>
              <span className="muted">
                Sent {result.receivedAt ? timeAgo(result.receivedAt, now) : 'recently'} ·{' '}
                {result.stillHolding ? 'Still in your wallet' : 'Moved or sold'}
              </span>
              {result.tx ? (
                <a
                  href={`https://solscan.io/tx/${result.tx}`}
                  target="_blank"
                  rel="noreferrer"
                  className="tx-link num"
                >
                  See the transaction: {shortAddr(result.tx, 8, 8)} ↗
                </a>
              ) : null}
            </>
          ) : (
            <>
              <strong>{result.inQueue ? 'You’re in line' : 'Not yet'}</strong>
              <span className="muted">{result.reason}</span>
            </>
          )}
        </div>
      ) : null}
    </section>
  );
}
