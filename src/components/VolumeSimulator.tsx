'use client';

import React, { useState } from 'react';
import { fmtCompact, fmtSol, fmtUsd } from '@/lib/format';

const ASSUMED_SOL_USD = 185;

const PRESETS = [
  { label: '$250K', vol: 250_000 },
  { label: '$1M', vol: 1_000_000 },
  { label: '$5M', vol: 5_000_000 },
  { label: '$20M', vol: 20_000_000 },
];

export function VolumeSimulator() {
  const [volumeUsd, setVolumeUsd] = useState(2_500_000);

  // Estimates only: assumes pump.fun's ~1% creator fee, ~5% set aside for Solana fees,
  // rent and the safety buffer, SOL at ASSUMED_SOL_USD, and ~0.02 SOL per Scatter drop.
  const grossFeeUsd = volumeUsd * 0.01;
  const netFeeSol = (grossFeeUsd * 0.95) / ASSUMED_SOL_USD;
  const perChannelSol = netFeeSol / 3;
  const scatterWalletsDaily = Math.max(1, Math.round(perChannelSol / 0.02));
  const depthLpUsdDaily = perChannelSol * ASSUMED_SOL_USD;

  return (
    <section className="panel sim-panel">
      <div className="sim-head">
        <div>
          <h2 className="h2">What a day of trading would do</h2>
          <p className="muted">
            Pick a daily volume for a PRISM coin and see roughly how much gets burned, how many new
            holders it finds and how much liquidity gets locked in 24 hours.
          </p>
        </div>
        <div className="sim-presets">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              className={`preset-btn num${volumeUsd === p.vol ? ' on' : ''}`}
              onClick={() => setVolumeUsd(p.vol)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="sim-slider-row">
        <div className="sim-vol-readout">
          <span className="meta-label">24h trading volume</span>
          <strong className="sim-vol-num num">{fmtUsd(volumeUsd)}</strong>
        </div>
        <input
          type="range"
          min={100_000}
          max={25_000_000}
          step={100_000}
          value={volumeUsd}
          onChange={(e) => setVolumeUsd(Number(e.target.value))}
          className="range-input"
          aria-label="Simulated 24h trading volume in USD"
        />
        <div className="sim-fee-readout">
          <span className="meta-label">Fees made per day</span>
          <strong className="num">{fmtSol(netFeeSol, 1)} SOL</strong>
        </div>
      </div>

      <div className="sim-grid">
        <div className="sim-cell cell-flare">
          <span className="sim-cell-k">Flare · burned</span>
          <strong className="sim-cell-v num">~{fmtSol(perChannelSol, 1)} SOL</strong>
          <span className="sim-cell-sub num">of the coin bought and burned / day</span>
        </div>
        <div className="sim-cell cell-scatter">
          <span className="sim-cell-k">Scatter · new holders</span>
          <strong className="sim-cell-v num">~{fmtCompact(scatterWalletsDaily)} holders</strong>
          <span className="sim-cell-sub num">{fmtSol(perChannelSol, 1)} SOL of free drops / day</span>
        </div>
        <div className="sim-cell cell-depth">
          <span className="sim-cell-k">Depth · locked</span>
          <strong className="sim-cell-v num">~{fmtSol(perChannelSol, 1)} SOL</strong>
          <span className="sim-cell-sub num">{fmtUsd(depthLpUsdDaily)} of locked liquidity / day</span>
        </div>
      </div>
      <p className="meta-label sim-footnote">
        Estimates only, not live data. Assumes a 1% creator fee, ~5% for Solana costs, SOL at $
        {ASSUMED_SOL_USD} and ~0.02 SOL per drop.
      </p>
    </section>
  );
}
