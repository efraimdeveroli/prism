'use client';

import React from 'react';
import { ScatterIcon } from '@/components/PrismLogo';
import { PrismCanvas } from '@/components/PrismCanvas';
import { StartsAtLaunch } from '@/components/StartsAtLaunch';

export default function ScatterPage() {
  return (
    <>
      <section className="chamber-head">
        <div className="chamber-title-row">
          <ScatterIcon size={28} />
          <h1 className="display-s">Scatter</h1>
          <span className="chamber-share share-scatter num">1/3 of fees</span>
        </div>
        <p className="lede">
          New holders on autopilot. A third of every trading fee buys the coin and sends it, free,
          to real Solana traders who don&apos;t hold it yet. Nothing to claim, bots filtered out, one
          drop per wallet.
        </p>
      </section>

      <PrismCanvas mode="scatter" height={280} />

      <StartsAtLaunch
        title="The first drops go out on launch day"
        body="Once the first PRISM coin is trading, Scatter starts sending it to active Solana traders. Every drop will show up here, with a link to the transaction. There's nothing to sign up for: if you trade on Solana, you could be in the first round."
        items={[
          { label: 'New holders', note: 'wallets that got a drop' },
          { label: 'Still holding', note: 'kept what they got' },
          { label: 'Next in line', note: 'traders waiting for a drop' },
          { label: 'SOL spent', note: 'buying coins to give away' },
        ]}
      />
    </>
  );
}
