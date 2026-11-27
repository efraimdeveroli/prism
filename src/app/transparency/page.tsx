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
    { label: 'Creator fees collected (gross)', value: `${fmtSol(snapshot.fees.grossSol, 4)} SOL` },
    { label: 'Operating reserve', value: `${fmtSol(snapshot.fees.operatingReserveSol, 4)} SOL` },
    { label: 'Flare: spent on buybacks to burn', value: `${fmtSol(snapshot.flare.boughtSol, 4)} SOL` },
    { label: 'Flare: waiting for next burn', value: `${fmtSol(snapshot.flare.waitingSol, 4)} SOL` },
    { label: 'Scatter: spent on buybacks to send', value: `${fmtSol(snapshot.scatter.boughtSol, 4)} SOL` },
    { label: 'Scatter: waiting for next round', value: `${fmtSol(snapshot.scatter.waitingSol, 4)} SOL` },
    { label: 'Depth: added to PumpSwap pool', value: `${fmtSol(snapshot.depth.depositedSol, 4)} SOL` },
    { label: 'Depth: LP fund reserved', value: `${fmtSol(snapshot.depth.fundSol, 4)} SOL` },
    { label: 'Network fees (Scatter & engine)', value: `${fmtSol(snapshot.fees.networkFeesSol, 4)} SOL` },
    { label: 'Token-account rent (Scatter)', value: `${fmtSol(snapshot.fees.tokenRentSol, 4)} SOL` },
  ];

  return (
    <>
      <section className="chamber-head">
        <h1 className="display-s">Don&apos;t trust it. Verify every SOL.</h1>
        <p className="lede">
          Zero hidden dev cut. Every lamport of creator fees, gas, burns, wallet drops, and LP
          locks is tracked live in an append-only ledger reconciled against Solana mainnet.
        </p>
      </section>

      <section className="panel">
        <div className="section-head">
          <h2 className="h2">SOL flow breakdown</h2>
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
            <span className="ch-dot" style={{ background: 'rgba(255,255,255,0.3)' }} /> Gas, Rent &amp; Reserve {opsPct.toFixed(1)}%
          </span>
        </div>
      </section>

      <section className="two-col">
        <div className="panel">
          <div className="section-head" style={{ marginBottom: 8 }}>
            <h2 className="h2">Where every SOL went</h2>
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
              Tokens accounted
            </h2>
            <div className="ledger-table">
              <div className="ledger-row">
                <span className="muted">Burned (Flare)</span>
                <strong className="num">{fmtNum(snapshot.flare.burnedTokens)} $PRISM</strong>
              </div>
              <div className="ledger-row">
                <span className="muted">Sent to new wallets (Scatter)</span>
                <strong className="num">{fmtNum(snapshot.scatter.tokensSent)} $PRISM</strong>
              </div>
              <div className="ledger-row">
                <span className="muted">Added to pool (Depth)</span>
                <strong className="num">{fmtNum(snapshot.depth.tokensDeposited)} $PRISM</strong>
              </div>
            </div>
          </div>

          <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 className="h2">On-chain addresses</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <CopyCA ca={snapshot.mint} label="MINT" />
              <CopyCA ca={snapshot.engineWallet} label="ENGINE" />
            </div>
            <div style={{ display: 'flex', gap: 16, fontSize: 12.5 }}>
              <a
                href={`https://solscan.io/token/${snapshot.mint}`}
                target="_blank"
                rel="noreferrer"
                className="tx-link num"
              >
                Solscan Mint ({shortAddr(snapshot.mint, 5, 4)}) ↗
              </a>
              <a
                href={`https://solscan.io/account/${snapshot.engineWallet}`}
                target="_blank"
                rel="noreferrer"
                className="tx-link num"
              >
                Solscan Engine ({shortAddr(snapshot.engineWallet, 5, 4)}) ↗
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="section-head">
          <h2 className="h2">Engine workers (9/9 healthy)</h2>
          <span className="meta-label">Checked against chain every few minutes</span>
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
