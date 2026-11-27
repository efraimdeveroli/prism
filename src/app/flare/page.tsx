'use client';

import React from 'react';
import { FlareIcon } from '@/components/PrismLogo';
import { PrismCanvas } from '@/components/PrismCanvas';
import { StartsAtLaunch } from '@/components/StartsAtLaunch';

export default function FlarePage() {
  return (
    <>
      <section className="chamber-head">
        <div className="chamber-title-row">
          <FlareIcon size={28} />
          <h1 className="display-s">Flare</h1>
          <span className="chamber-share share-flare num">1/3 of fees</span>
        </div>
        <p className="lede">
          Supply only goes down. A third of every trading fee buys the coin on the open market and
          burns it forever. Every burn is public, so anyone can check each one on Solscan.
        </p>
      </section>

      <PrismCanvas mode="flare" height={280} />

      <StartsAtLaunch
        title="The burn tracker is waiting for its first burn"
        body="As soon as the first PRISM coin starts trading, every burn shows up here: how much was burned, what it cost, and a link to check it on Solscan."
        items={[
          { label: 'Burned forever', note: 'tokens gone for good' },
          { label: 'Share of supply', note: 'of the 1B total' },
          { label: 'Burns so far', note: 'each one on Solscan' },
          { label: 'SOL spent', note: 'buying the coin to burn' },
        ]}
      />
    </>
  );
}
