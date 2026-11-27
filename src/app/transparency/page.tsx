'use client';

import React from 'react';
import Link from 'next/link';
import { useEngine } from '@/lib/engine-context';
import { fmtNum, fmtSol, shortAddr } from '@/lib/format';
import { IS_LIVE, SITE } from '@/lib/site';
import { CopyCA } from '@/components/CopyCA';

// The planned split of every fee: ~5% for Solana costs, the rest a third each.
const PLAN = [
  { key: 'flare', label: 'Flare · buy and burn', pct: 31.67, cls: 'flow-seg-flare', dot: 'ch-flare' },
  { key: 'scatter', label: 'Scatter · free drops', pct: 31.67, cls: 'flow-seg-scatter', dot: 'ch-scatter' },
  { key: 'depth', label: 'Depth · locked liquidity', pct: 31.66, cls: 'flow-seg-depth', dot: 'ch-depth' },
  { key: 'ops', label: 'Solana fees, rent & buffer', pct: 5, cls: 'flow-seg-ops', dot: '' },
];

const ENGINE_PARTS = [
  { name: 'fees', role: 'Collects trading fees from pump.fun' },
  { name: 'discovery', role: 'Finds active Solana traders' },
  { name: 'eligibility', role: 'Filters out bots and repeat wallets' },
  { name: 'buyback', role: 'Buys the coin on the market' },
  { name: 'distribution', role: 'Sends free drops to new holders' },
  { name: 'confirm', role: 'Confirms every transaction landed' },
  { name: 'stats', role: 'Checks balances against the blockchain' },
  { name: 'burn', role: 'Burns tokens forever' },
  { name: 'liquidity', role: 'Watches for graduation, then locks liquidity' },
];

export default function TransparencyPage() {
  const { snapshot } = useEngine();

  const rows: { label: string; value: number }[] = [
    { label: 'Trading fees collected (total)', value: snapshot.fees.grossSol },
    { label: 'Flare: spent buying to burn', value: snapshot.flare.boughtSol },
    { label: 'Scatter: spent buying to give away', value: snapshot.scatter.boughtSol },
    { label: 'Depth: saved for liquidity', value: snapshot.depth.fundSol },
    { label: 'Depth: locked in PumpSwap pool', value: snapshot.depth.depositedSol },
    { label: 'Solana network fees', value: snapshot.fees.networkFeesSol },
    { label: 'Wallet setup rent for new holders', value: snapshot.fees.tokenRentSol },
    { label: 'Safety buffer for the engine', value: snapshot.fees.operatingReserveSol },
  ];

  return (
    <>
      <section className="chamber-head">
        <h1 className="display-s">Don&apos;t trust it. Verify every SOL.</h1>
        <p className="lede">
          No hidden dev cut. From the very first trade, every bit of SOL that comes in is accounted
          for here: what was burned, what was given away, what was locked, and what went to Solana
          fees, each checked against the blockchain every few minutes.
        </p>
      </section>

      <section className="panel">
        <div className="section-head">
          <h2 className="h2">How every fee gets split</h2>
          <span className="meta-label">The same for every PRISM coin</span>
        </div>
        <div className="flow-bar" aria-label="How each fee is split">
          {PLAN.map((p) => (
            <div key={p.key} className={p.cls} style={{ width: `${p.pct}%` }} />
          ))}
        </div>
        <div className="flow-legend num">
          {PLAN.map((p) => (
            <span key={p.key} className="legend-item">
              <span
                className={`ch-dot ${p.dot}`}
                style={p.dot ? undefined : { background: 'rgba(255,255,255,0.3)' }}
              />{' '}
              {p.label} {p.key === 'ops' ? '~5%' : '1/3 of the rest'}
            </span>
          ))}
        </div>
        <p className="muted flow-note">
          About 5% of each fee first covers Solana network fees, wallet setup rent for new holders
          and a small safety buffer. What&apos;s left is split exactly a third each. <em>0% goes to
          the dev.</em>
        </p>
      </section>

      <section className="two-col">
        <div className="panel">
          <div className="section-head" style={{ marginBottom: 8 }}>
            <h2 className="h2">Every SOL, line by line</h2>
            {!IS_LIVE ? <span className="meta-label">Starts at launch</span> : null}
          </div>
          <div className="ledger-table">
            {rows.map((r) => (
              <div key={r.label} className="ledger-row">
                <span className="muted">{r.label}</span>
                <strong className="num">{IS_LIVE ? `${fmtSol(r.value, 4)} SOL` : '—'}</strong>
              </div>
            ))}
          </div>
          {!IS_LIVE ? (
            <p className="muted flow-note">
              Nothing has traded yet, so the ledger is empty. It fills in from the first trade on the
              first PRISM coin.
            </p>
          ) : null}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="panel">
            <h2 className="h2" style={{ marginBottom: 12 }}>
              Where the tokens go
            </h2>
            <div className="ledger-table">
              <div className="ledger-row">
                <span className="muted">Burned forever (Flare)</span>
                <strong className="num">{IS_LIVE ? fmtNum(snapshot.flare.burnedTokens) : '—'}</strong>
              </div>
              <div className="ledger-row">
                <span className="muted">Given to new holders (Scatter)</span>
                <strong className="num">{IS_LIVE ? fmtNum(snapshot.scatter.tokensSent) : '—'}</strong>
              </div>
              <div className="ledger-row">
                <span className="muted">Locked in the pool (Depth)</span>
                <strong className="num">{IS_LIVE ? fmtNum(snapshot.depth.tokensDeposited) : '—'}</strong>
              </div>
            </div>
          </div>

          <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 className="h2">Check it yourself</h2>
            {SITE.mint || SITE.engineWallet ? (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {SITE.mint ? <CopyCA ca={SITE.mint} label="MINT" /> : null}
                  {SITE.engineWallet ? <CopyCA ca={SITE.engineWallet} label="ENGINE" /> : null}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 16px', fontSize: 12.5 }}>
                  {SITE.mint ? (
                    <a href={`https://solscan.io/token/${SITE.mint}`} target="_blank" rel="noreferrer" className="tx-link num">
                      Token on Solscan ({shortAddr(SITE.mint, 5, 4)}) ↗
                    </a>
                  ) : null}
                  {SITE.engineWallet ? (
                    <a href={`https://solscan.io/account/${SITE.engineWallet}`} target="_blank" rel="noreferrer" className="tx-link num">
                      Engine wallet on Solscan ({shortAddr(SITE.engineWallet, 5, 4)}) ↗
                    </a>
                  ) : null}
                </div>
              </>
            ) : (
              <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.55 }}>
                The contract address and engine wallet are published here the moment the first coin
                launches, so anyone can follow every SOL on Solscan.
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="section-head">
          <h2 className="h2">What the engine does</h2>
          <span className="meta-label">{IS_LIVE ? 'Each part reports in every few seconds' : 'Switches on at launch'}</span>
        </div>
        <div className="worker-grid">
          {ENGINE_PARTS.map((w) => (
            <div key={w.name} className="worker-card">
              <div className="worker-top">
                <span className="worker-name num">{w.name}</span>
                <span className="meta-label">{IS_LIVE ? 'running' : 'ready'}</span>
              </div>
              <span className="worker-role">{w.role}</span>
            </div>
          ))}
        </div>
      </section>

      {!IS_LIVE ? (
        <section className="panel" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
          <div>
            <h2 className="h2">Want your coin to be the first line in this ledger?</h2>
            <p className="muted" style={{ marginTop: 4 }}>
              Launch first and every burn, drop and lock on this page is yours.
            </p>
          </div>
          <Link href="/launch" className="btn btn-primary">
            Be the first to launch
          </Link>
        </section>
      ) : null}
    </>
  );
}
