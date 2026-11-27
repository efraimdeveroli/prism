'use client';

import React, { useState } from 'react';
import { BurnPoint } from '@/lib/types';
import { fmtCompact, fmtSol } from '@/lib/format';

export function BurnChart({ history }: { history: BurnPoint[] }) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const w = 680;
  const h = 190;
  const padL = 12;
  const padR = 12;
  const padT = 18;
  const padB = 28;

  const maxVal = Math.max(...history.map((p) => p.cumulativeTokens), 1);

  const coords = history.map((pt, i) => {
    const x = padL + (i / Math.max(1, history.length - 1)) * (w - padL - padR);
    const y = padT + (1 - pt.cumulativeTokens / (maxVal * 1.12)) * (h - padT - padB);
    return { ...pt, x, y };
  });

  const linePath = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${h - padB} L ${coords[0].x.toFixed(1)} ${h - padB} Z`;

  const active = hoverIdx !== null ? coords[hoverIdx] : coords[coords.length - 1];

  return (
    <div className="chart-wrap">
      <div className="chart-top">
        <span className="meta-label">Cumulative supply burned</span>
        <div className="chart-readout num">
          <strong>{fmtCompact(active.cumulativeTokens)} $PRISM</strong>
          <span className="muted"> · {fmtSol(active.solSpent, 2)} SOL ({active.label})</span>
        </div>
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="burn-svg" role="img" aria-label="Cumulative burn curve">
        <defs>
          <linearGradient id="flareArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FF5A26" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#FF5A26" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Subtle horizontal reference lines */}
        {[0.25, 0.5, 0.75].map((r) => {
          const y = padT + r * (h - padT - padB);
          return (
            <line
              key={r}
              x1={padL}
              x2={w - padR}
              y1={y}
              y2={y}
              stroke="rgba(255,255,255,0.06)"
              strokeDasharray="3 4"
            />
          );
        })}

        <path d={areaPath} fill="url(#flareArea)" />
        <path d={linePath} fill="none" stroke="#FF5A26" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />

        {coords.map((c, i) => {
          const isHover = hoverIdx === i || (hoverIdx === null && i === coords.length - 1);
          return (
            <g key={c.label} onMouseEnter={() => setHoverIdx(i)} onMouseLeave={() => setHoverIdx(null)}>
              <circle cx={c.x} cy={c.y} r={isHover ? 5 : 3} fill={isHover ? '#FFD2B8' : '#FF5A26'} />
              <rect x={c.x - 28} y={0} width={56} height={h} fill="transparent" style={{ cursor: 'crosshair' }} />
              <text
                x={c.x}
                y={h - 6}
                textAnchor="middle"
                fill="rgba(154,167,184,0.72)"
                fontSize="11"
                fontFamily="var(--mono)"
              >
                {c.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
