'use client';

import React from 'react';
import { DepthIcon } from '@/components/PrismLogo';
import { PrismCanvas } from '@/components/PrismCanvas';
import { StartsAtLaunch } from '@/components/StartsAtLaunch';

export default function DepthPage() {
  return (
    <>
      <section className="chamber-head">
        <div className="chamber-title-row">
          <DepthIcon size={28} />
          <h1 className="display-s">Depth</h1>
          <span className="chamber-share share-depth num">1/3 of fees</span>
        </div>
        <p className="lede">
          Liquidity nobody can pull. A third of every trading fee is saved as SOL while the coin is
          on pump.fun. When it graduates to PumpSwap, all of it goes into the pool and is locked
          forever, so no one, not even the team, can ever take it out.
        </p>
      </section>

      <PrismCanvas mode="depth" graduationPct={0} height={280} />

      <StartsAtLaunch
        title="The liquidity vault opens with the first coin"
        body="From the first trade, a third of every fee is saved here as SOL. When the coin graduates to PumpSwap, all of it goes into the pool and gets locked forever. You'll see every deposit and lock on this page."
        items={[
          { label: 'Saved for liquidity', note: 'SOL waiting to lock' },
          { label: 'Progress to PumpSwap', note: 'locks at 100%' },
          { label: 'Locked in pool', note: 'can never be pulled' },
          { label: 'Liquidity locks', note: 'each one on Solscan' },
        ]}
      />
    </>
  );
}
