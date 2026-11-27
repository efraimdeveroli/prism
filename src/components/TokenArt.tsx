import React from 'react';

// Code-drawn token art: a light beam passing through a faceted shape, tinted with
// the coin's accent colour. The shape and angle come from the ticker, so every coin
// gets its own stable image without any uploaded file.

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const SHAPES = [
  // triangle prism
  'M32 13 L50 45 L14 45 Z',
  // diamond
  'M32 11 L51 32 L32 53 L13 32 Z',
  // hexagon
  'M32 12 L49 22 L49 42 L32 52 L15 42 L15 22 Z',
  // tall shard
  'M28 10 L46 24 L38 54 L18 40 Z',
];

interface TokenArtProps {
  seed: string;
  accent: string;
  size?: number;
  title?: string;
}

export function TokenArt({ seed, accent, size = 44, title }: TokenArtProps) {
  const h = hash(seed || 'PRISM');
  const shape = SHAPES[h % SHAPES.length];
  const tilt = ((h >> 4) % 50) - 25;
  const id = `ta-${h.toString(36)}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      style={{ display: 'block', borderRadius: '50%' }}
    >
      <defs>
        <radialGradient id={`${id}-bg`} cx="30%" cy="22%" r="85%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.55" />
          <stop offset="55%" stopColor="#101826" />
          <stop offset="100%" stopColor="#06080d" />
        </radialGradient>
        <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.5" />
          <stop offset="60%" stopColor={accent} stopOpacity="0.28" />
          <stop offset="100%" stopColor="#06080d" stopOpacity="0.6" />
        </linearGradient>
        <clipPath id={`${id}-clip`}>
          <circle cx="32" cy="32" r="32" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-clip)`}>
        <rect width="64" height="64" fill={`url(#${id}-bg)`} />
        <g transform={`rotate(${tilt} 32 32)`}>
          <path d="M-4 30 L32 31" stroke="#fff" strokeOpacity="0.75" strokeWidth="1.6" />
          <path d="M32 31 L70 20" stroke="#FF5A26" strokeWidth="2.2" strokeOpacity="0.9" />
          <path d="M32 31 L70 32" stroke="#5CE1FF" strokeWidth="2.2" strokeOpacity="0.9" />
          <path d="M32 31 L70 44" stroke="#3B6BFF" strokeWidth="2.2" strokeOpacity="0.9" />
        </g>
        <path d={shape} fill={`url(#${id}-glass)`} stroke="#ffffff" strokeOpacity="0.85" strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="32" cy="32" r="31" fill="none" stroke={accent} strokeOpacity="0.45" strokeWidth="1.5" />
      </g>
    </svg>
  );
}
