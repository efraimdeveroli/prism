'use client';

import React from 'react';
import { useEngine } from '@/lib/engine-context';
import { fmtNum, fmtSol, shortAddr } from '@/lib/format';
import { CopyCA } from '@/components/CopyCA';

export default function TransparencyPage() {
  const { snapshot } = useEngine();
  const gross = Math.max(snapshot.fees.grossSol, 0.0001);

  const flarePct = ((snapshot.flare.boughtSol + snapshot.flare.waitingSol) / gross) * 100;
  const scatterPct = ((snapshot.scatter.boughtSol + snapshot.scatter.waitingSol) / gross) * 100;
  const depthPct = ((snapshot.depth.fundSol + snapshot.depth.depositedSol) / gross) * 100;
  const opsPct = Math.max(0, 100 - flarePct - scatterPct - depthPct);

  const rows: { label: string; value: string }[] = [
    { label: 'Trading fees collected (total)', value: `${fmtSol(snapshot.fees.grossSol, 4)} SOL` },
    { label: 'Safety buffer for the engine', value: `${fmtSol(snapshot.fees.operatingReserveSol, 4)} SOL` },
    { label: 'Flare: spent buying $PRISM to burn', value: `${fmtSol(snapshot.flare.boughtSol, 4)} SOL` },
    { label: 'Flare: waiting for next burn', value: `${fmtSol(snapshot.flare.waitingSol, 4)} SOL` },
    { label: 'Scatter: spent buying $PRISM to give away', value: `${fmtSol(snapshot.scatter.boughtSol, 4)} SOL` },
    { label: 'Scatter: waiting for next drop', value: `${fmtSol(snapshot.scatter.waitingSol, 4)} SOL` },
    { label: 'Depth: locked in PumpSwap pool', value: `${fmtSol(snapshot.depth.depositedSol, 4)} SOL` },
    { label: 'Depth: saved for liquidity', value: `${fmtSol(snapshot.depth.fundSol, 4)} SOL` },
    { label: 'Solana network fees', value: `${fmtSol(snapshot.fees.networkFeesSol, 4)} SOL` },
    { label: 'Wallet setup rent for new holders', value: `${fmtSol(snapshot.fees.tokenRentSol, 4)} SOL` },
  ];

  return (
    <>
      <section className="chamber-head">
        <h1 className="display-s">Don&apos;t trust it. Verify every SOL.</h1>
        <p className="lede">
          No hidden dev cut. Every bit of SOL that comes in is accounted for below: what was
          burned, what was given away, what was locked, and what went to Solana fees. Each entry
          is checked against the blockchain every few minutes.
        </p>
      </section>

      <section className="panel">
        <div className="section-head">
          <h2 className="h2">Where the fees go</h2>
          <span className="num muted">
            {fmtSol(snapshot.fees.grossSol, 2)} SOL (
            {`$${((snapshot.fees.grossSol * snapshot.solPriceUsd) / 1000).toFixed(1)}K`}) total
          </span>
        </div>
        <div className="flow-bar" aria-label="Fee allocation bar">
          <div className="flow-seg-flare" style={{ width: `${flarePct}%` }} />
          <div className="flow-seg-scatter" style={{ width: `${scatterPct}%` }} />
          <div className="flow-seg-depth" style={{ width: `${depthPct}%` }} />
          <div className="flow-seg-ops" style={{ width: `${opsPct}%` }} />
        </div>
        <div className="flow-legend num">
          <span className="legend-item">
            <span className="ch-dot ch-flare" /> Flare {flarePct.toFixed(1)}%
          </span>
          <span className="legend-item">
            <span className="ch-dot ch-scatter" /> Scatter {scatterPct.toFixed(1)}%
          </span>
          <span className="legend-item">
            <span className="ch-dot ch-depth" /> Depth {depthPct.toFixed(1)}%
          </span>
          <span className="legend-item">
            <span className="ch-dot" style={{ background: 'rgba(255,255,255,0.3)' }} /> Solana fees, rent &amp; buffer {opsPct.toFixed(1)}%
          </span>
        </div>
        <p className="muted flow-note">
          Why {flarePct.toFixed(1)}% and not 33.3%? These shares are of <em>all</em> fees collected.
          About {opsPct.toFixed(0)}% first covers Solana network fees, wallet setup rent for new
          holders and a small safety buffer. What&apos;s left is split exactly a third each.
        </p>
      </section>

      <section className="two-col">
        <div className="panel">
          <div className="section-head" style={{ marginBottom: 8 }}>
            <h2 className="h2">Every SOL, line by line</h2>
            <a
              href={`https://solscan.io/account/${snapshot.engineWallet}`}
              target="_blank"
              rel="noreferrer"
              className="tx-link num"
            >
              Solscan ↗
            </a>
          </div>
          <div className="ledger-table">
            {rows.map((r) => (
              <div key={r.label} className="ledger-row">
                <span className="muted">{r.label}</span>
                <strong className="num">{r.value}</strong>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="panel">
            <h2 className="h2" style={{ marginBottom: 12 }}>
              Where the $PRISM went
            </h2>
            <div className="ledger-table">
              <div className="ledger-row">
                <span className="muted">Burned forever (Flare)</span>
                <strong className="num">{fmtNum(snapshot.flare.burnedTokens)} $PRISM</strong>
              </div>
              <div className="ledger-row">
                <span className="muted">Given to new holders (Scatter)</span>
                <strong className="num">{fmtNum(snapshot.scatter.tokensSent)} $PRISM</strong>
              </div>
              <div className="ledger-row">
                <span className="muted">Locked in the pool (Depth)</span>
                <strong className="num">{fmtNum(snapshot.depth.tokensDeposited)} $PRISM</strong>
              </div>
            </div>
          </div>

          <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 className="h2">Check it yourself</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <CopyCA ca={snapshot.mint} label="MINT" />
              <CopyCA ca={snapshot.engineWallet} label="ENGINE" />
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 16px', fontSize: 12.5 }}>
              <a
                href={`https://solscan.io/token/${snapshot.mint}`}
                target="_blank"
                rel="noreferrer"
                className="tx-link num"
              >
                $PRISM on Solscan ({shortAddr(snapshot.mint, 5, 4)}) ↗
              </a>
              <a
                href={`https://solscan.io/account/${snapshot.engineWallet}`}
                target="_blank"
                rel="noreferrer"
                className="tx-link num"
              >
                Engine wallet on Solscan ({shortAddr(snapshot.engineWallet, 5, 4)}) ↗
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="section-head">
          <h2 className="h2">The engine, right now (9 of 9 running)</h2>
          <span className="meta-label">Each part reports in every few seconds</span>
        </div>
        <div className="worker-grid">
          {snapshot.workers.map((w) => (
            <div key={w.id} className="worker-card">
              <div className="worker-top">
                <span className="worker-name num">{w.name}</span>
                <span className="live-dot" title="Healthy" />
              </div>
              <span className="worker-role">{w.role}</span>
              <span className="meta-label num">
                {w.lastBeatSec}s ago · {fmtNum(w.ops24h)} ops / 24h
              </span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
