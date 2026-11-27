'use client';

import React, { useState } from 'react';
import { fmtCompact, fmtSol, fmtUsd } from '@/lib/format';
import { useEngine } from '@/lib/engine-context';

const PRESETS = [
  { label: '$250K', vol: 250_000 },
  { label: '$1M', vol: 1_000_000 },
  { label: '$5M', vol: 5_000_000 },
  { label: '$20M', vol: 20_000_000 },
];

export function VolumeSimulator() {
  const { snapshot } = useEngine();
  const [volumeUsd, setVolumeUsd] = useState(2_500_000);

  // Typical ~1% creator fee rate on pump.fun, minus ~5% for Solana fees, rent and the safety buffer (matches the Transparency ledger)
  const grossFeeUsd = volumeUsd * 0.01;
  const netFeeSol = (grossFeeUsd * 0.95) / snapshot.solPriceUsd;
  const perChannelSol = netFeeSol / 3;

  const flareTokensDaily = Math.round((perChannelSol * snapshot.solPriceUsd) / snapshot.market.priceUsd);
  const flarePctSupply = ((flareTokensDaily / 1_000_000_000) * 100).toFixed(2);
  const scatterWalletsDaily = Math.max(12, Math.round(perChannelSol * 46));
  const depthLpUsdDaily = perChannelSol * snapshot.solPriceUsd;

  return (
    <section className="panel sim-panel">
      <div className="sim-head">
        <div>
          <h2 className="h2">What a day of trading does</h2>
          <p className="muted">
            Drag the slider to a daily volume and see how much $PRISM gets burned, how many new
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
          <strong className="sim-cell-v num">{fmtCompact(flareTokensDaily)} $PRISM</strong>
          <span className="sim-cell-sub num">~{flarePctSupply}% of supply burned / day</span>
        </div>
        <div className="sim-cell cell-scatter">
          <span className="sim-cell-k">Scatter · new holders</span>
          <strong className="sim-cell-v num">+{fmtCompact(scatterWalletsDaily)} holders</strong>
          <span className="sim-cell-sub num">{fmtSol(perChannelSol, 1)} SOL of $PRISM given away / day</span>
        </div>
        <div className="sim-cell cell-depth">
          <span className="sim-cell-k">Depth · locked</span>
          <strong className="sim-cell-v num">+{fmtSol(perChannelSol, 1)} SOL</strong>
          <span className="sim-cell-sub num">{fmtUsd(depthLpUsdDaily)} of locked liquidity / day</span>
        </div>
      </div>
    </section>
  );
}
