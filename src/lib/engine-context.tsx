'use client';

import React, { createContext, useContext, useEffect, useCallback, useRef } from 'react';
import { Channel, FeedEvent, LaunchedCoin, PrismSnapshot } from './types';
import { SITE } from './site';

// Real data only. Before launch everything is zero and there are no coins or
// activity yet; pages show "starts at launch" states instead of numbers. When the
// back end exists, load the snapshot, coins and feed from it here.
const EMPTY_SNAPSHOT: PrismSnapshot = {
  symbol: 'PRISM',
  mint: SITE.mint,
  engineWallet: SITE.engineWallet,
  solPriceUsd: 0,
  graduated: false,
  graduationPct: 0,
  shares: { flare: 33.33, scatter: 33.34, depth: 33.33 },
  fees: { grossSol: 0, netSol: 0, operatingReserveSol: 0, networkFeesSol: 0, tokenRentSol: 0 },
  flare: { burnedTokens: 0, burnedPct: 0, burns: 0, boughtSol: 0, waitingSol: 0, history: [] },
  scatter: {
    walletsReached: 0,
    stillHolding: 0,
    holdersNow: 0,
    queueCount: 0,
    boughtSol: 0,
    tokensSent: 0,
    waitingSol: 0,
  },
  depth: { fundSol: 0, depositedSol: 0, tokensDeposited: 0, lpBurnedCount: 0, deposits: 0, poolAddress: null },
  market: { priceUsd: 0, marketCapUsd: 0, volume24hUsd: 0 },
  workers: [],
  feed: [],
};

type PulseListener = (channel: Channel, event?: FeedEvent) => void;

interface EngineContextValue {
  snapshot: PrismSnapshot;
  coins: LaunchedCoin[];
  subscribePulse: (fn: PulseListener) => () => void;
  /** Visual only: sends a pulse of light through the animations. Changes no data. */
  triggerRefraction: (channel?: Channel) => void;
}

const EngineContext = createContext<EngineContextValue | null>(null);

export function EngineProvider({ children }: { children: React.ReactNode }) {
  const listenersRef = useRef<Set<PulseListener>>(new Set());

  const subscribePulse = useCallback((fn: PulseListener) => {
    listenersRef.current.add(fn);
    return () => {
      listenersRef.current.delete(fn);
    };
  }, []);

  const triggerRefraction = useCallback((forcedChannel?: Channel) => {
    const channels: Channel[] = ['flare', 'scatter', 'depth'];
    const channel = forcedChannel ?? channels[Math.floor(Math.random() * channels.length)];
    listenersRef.current.forEach((fn) => fn(channel));
  }, []);

  // Keep the animations breathing with an occasional visual pulse.
  useEffect(() => {
    const timer = setInterval(() => triggerRefraction(), 6500);
    return () => clearInterval(timer);
  }, [triggerRefraction]);

  return (
    <EngineContext.Provider
      value={{ snapshot: EMPTY_SNAPSHOT, coins: [], subscribePulse, triggerRefraction }}
    >
      {children}
    </EngineContext.Provider>
  );
}

export function useEngine() {
  const ctx = useContext(EngineContext);
  if (!ctx) throw new Error('useEngine must be used inside EngineProvider');
  return ctx;
}
