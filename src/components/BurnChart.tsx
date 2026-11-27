'use client';

import React, { useMemo, useState } from 'react';
import { BurnPoint } from '@/lib/types';
import { fmtCompact, fmtSol } from '@/lib/format';

// Deterministic pseudo-random so the chart looks the same on every render
function noise(i: number): number {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

const SUB_STEPS = 8; // burns drawn between each daily point

export function BurnChart({ history }: { history: BurnPoint[] }) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const w = 680;
  const h = 200;
  const padL = 26;
  const padR = 26;
  const padT = 18;
  const padB = 34;

  const maxVal = Math.max(...history.map((p) => p.cumulativeTokens), 1);
  const xFor = (i: number) => padL + (i / Math.max(1, history.length - 1)) * (w - padL - padR);
  const yFor = (v: number) => padT + (1 - v / (maxVal * 1.12)) * (h - padT - padB);

  const coords = history.map((pt, i) => ({ ...pt, x: xFor(i), y: yFor(pt.cumulativeTokens) }));

  // Burns land in uneven bursts: build a stepped line between the daily points,
  // with a marker for each individual burn.
  const { linePath, burns } = useMemo(() => {
    const pts: { x: number; y: number }[] = [{ x: coords[0].x, y: coords[0].y }];
    const marks: { x: number; y: number; size: number }[] = [];
    for (let i = 0; i < coords.length - 1; i++) {
      const a = coords[i];
      const b = coords[i + 1];
      const weights = Array.from({ length: SUB_STEPS }, (_, k) => 0.25 + noise(i * 31 + k) ** 2 * 1.6);
      const total = weights.reduce((s, v) => s + v, 0);
      let acc = a.cumulativeTokens;
      for (let k = 0; k < SUB_STEPS; k++) {
        const t = (k + 1) / SUB_STEPS;
        const x = a.x + (b.x - a.x) * (t - 0.5 / SUB_STEPS + (noise(i * 17 + k) - 0.5) * 0.04);
        const step = ((b.cumulativeTokens - a.cumulativeTokens) * weights[k]) / total;
        pts.push({ x, y: yFor(acc) });
        acc += step;
        const y = yFor(acc);
        pts.push({ x, y });
        marks.push({ x, y, size: Math.min(4, 1.6 + (weights[k] / (total / SUB_STEPS)) * 0.9) });
      }
      pts.push({ x: b.x, y: b.y });
    }
    return {
      linePath: pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' '),
      burns: marks,
    };
    // coords are derived from history, which is the real dependency
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [history]);

  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${h - padB} L ${coords[0].x.toFixed(1)} ${h - padB} Z`;
  const active = hoverIdx !== null ? coords[hoverIdx] : coords[coords.length - 1];

  return (
    <div className="chart-wrap">
      <div className="chart-top">
        <span className="meta-label">Total $PRISM burned so far</span>
        <div className="chart-readout num">
          <strong>{fmtCompact(active.cumulativeTokens)} $PRISM</strong>
          <span className="muted"> · {fmtSol(active.solSpent, 2)} SOL spent ({active.label})</span>
        </div>
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="burn-svg" role="img" aria-label="Total $PRISM burned over time">
        <defs>
          <linearGradient id="flareArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FF5A26" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#FF5A26" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {[0.25, 0.5, 0.75].map((r) => {
          const y = padT + r * (h - padT - padB);
          return (
            <line key={r} x1={padL} x2={w - padR} y1={y} y2={y} stroke="rgba(255,255,255,0.06)" strokeDasharray="3 4" />
          );
        })}

        <path d={areaPath} fill="url(#flareArea)" />
        <path d={linePath} fill="none" stroke="#FF5A26" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

        {/* One tick per burn along the baseline, and a glint where it hit the line */}
        {burns.map((b, i) => (
          <g key={i} aria-hidden="true">
            <line x1={b.x} x2={b.x} y1={h - padB} y2={h - padB - 3 - b.size * 1.6} stroke="rgba(255,138,92,0.55)" strokeWidth="1.4" />
            <circle cx={b.x} cy={b.y} r={b.size * 0.55} fill="#FFB08F" opacity="0.8" />
          </g>
        ))}

        {coords.map((c, i) => {
          const isHover = hoverIdx === i || (hoverIdx === null && i === coords.length - 1);
          const anchor = i === 0 ? 'start' : i === coords.length - 1 ? 'end' : 'middle';
          return (
            <g key={c.label} onMouseEnter={() => setHoverIdx(i)} onMouseLeave={() => setHoverIdx(null)}>
              <circle cx={c.x} cy={c.y} r={isHover ? 5.5 : 3.4} fill={isHover ? '#FFD2B8' : '#FF5A26'} stroke="#06080d" strokeWidth="1.5" />
              <rect x={c.x - 28} y={0} width={56} height={h} fill="transparent" style={{ cursor: 'crosshair' }} />
              <text
                x={i === 0 ? c.x - 10 : i === coords.length - 1 ? c.x + 10 : c.x}
                y={h - 10}
                textAnchor={anchor}
                fill="rgba(154,167,184,0.8)"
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
