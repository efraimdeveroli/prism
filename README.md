# PRISM — One fee. Refracted three ways.

Frontend application for **PRISM**, an autonomous Solana fee-refraction protocol and pump.fun launchpad where every creator fee is split three ways on-chain:

- **Flare (33.33%)** — Open-market buyback & permanent SPL token burn
- **Scatter (33.34%)** — Buyback & direct distribution to active Solana traders (zero claim, anti-bot)
- **Depth (33.33%)** — SOL reserve pre-graduation, then paired PumpSwap LP with atomic LP token burn

## Features

- **Custom Logo 5A (Glass Refraction)** SVG lockup & dynamic `1200×630` OpenGraph social card (`/opengraph-image`)
- **Interactive Optical Canvas** (`src/components/PrismCanvas.tsx`):
  - Overview: 3D-faceted smoked-glass prism with smooth cursor beam bending, travelling photon packets, and seamless flush dispersion beams
  - Flare: Volumetric thermal plasma + descending hex token vaporization furnace
  - Scatter: 40-node Solana trader constellation with curved bezier photons & discovery lens
  - Depth: Multi-layer harmonic fluid meniscus, underwater caustic shafts, and SOL splash physics
- **All 9 Routes**: `/`, `/flare`, `/scatter`, `/depth`, `/launch`, `/coins`, `/coin/[mint]`, `/transparency`, `/how`
- **Launchpad (`/launch`)**: 1:1 artwork + 3:1 banner upload, category tags, socials, initial dev buy presets + estimated supply %, slippage & priority fee controls, wallet connect (Phantom / Solflare / Backpack / Demo), and live preview card
- **Live Simulation Engine** (`src/lib/engine-context.tsx`): Realistic live refraction ticker with rolling number odometers, ready to wire to your Solana backend API endpoints

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Production Build

```bash
npm run build
npm run start
```
