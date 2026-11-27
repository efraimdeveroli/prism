'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { Channel, FeedEvent, LaunchedCoin, PrismSnapshot, WalletCheckResult } from './types';
import { randomMint, randomTxSig } from './format';

const BASE_TIME = 1795799000000;
// Seeded demo activity is placed relative to the visitor's clock so the feed reads
// "just now / 2m ago" instead of a fixed date. The server render keeps BASE_TIME;
// times only show after mount, so this never causes a hydration mismatch.
const NOW = typeof window === 'undefined' ? BASE_TIME : Date.now();

const INITIAL_SNAPSHOT: PrismSnapshot = {
  symbol: 'PRISM',
  mint: 'PRSM7xK9vN4qT2wL8mR5cY1bH6jF3dZ8nA4pQ9pump',
  engineWallet: 'Eng9vP3kR7mW2xL5nQ8cT4bY6hF1jD9sA3uV2prsm',
  solPriceUsd: 184.5,
  graduated: false,
  graduationPct: 74.6,
  shares: {
    flare: 33.33,
    scatter: 33.34,
    depth: 33.33,
  },
  fees: {
    grossSol: 148.42,
    netSol: 141.18,
    operatingReserveSol: 2.96,
    networkFeesSol: 1.84,
    tokenRentSol: 2.44,
  },
  flare: {
    burnedTokens: 48_720_000,
    burnedPct: 4.872,
    burns: 194,
    boughtSol: 46.82,
    waitingSol: 0.24,
    history: [
      { label: 'Day 1', cumulativeTokens: 4_100_000, solSpent: 3.8 },
      { label: 'Day 2', cumulativeTokens: 11_450_000, solSpent: 10.6 },
      { label: 'Day 3', cumulativeTokens: 19_800_000, solSpent: 18.4 },
      { label: 'Day 4', cumulativeTokens: 28_300_000, solSpent: 26.9 },
      { label: 'Day 5', cumulativeTokens: 35_900_000, solSpent: 34.2 },
      { label: 'Day 6', cumulativeTokens: 42_150_000, solSpent: 40.5 },
      { label: 'Now', cumulativeTokens: 48_720_000, solSpent: 46.82 },
    ],
  },
  scatter: {
    walletsReached: 3_842,
    stillHolding: 2_614,
    holdersNow: 4_918,
    queueCount: 412,
    boughtSol: 46.91,
    tokensSent: 49_110_000,
    waitingSol: 0.16,
  },
  depth: {
    fundSol: 47.05,
    depositedSol: 0,
    tokensDeposited: 0,
    lpBurnedCount: 0,
    deposits: 0,
    poolAddress: null,
  },
  market: {
    priceUsd: 0.00248,
    marketCapUsd: 2_480_000,
    volume24hUsd: 1_840_000,
  },
  workers: [
    { id: 'fees', name: 'fees', role: 'Collects trading fees from pump.fun', status: 'healthy', lastBeatSec: 4, ops24h: 412 },
    { id: 'discovery', name: 'discovery', role: 'Finds active Solana traders', status: 'healthy', lastBeatSec: 2, ops24h: 18420 },
    { id: 'eligibility', name: 'eligibility', role: 'Filters out bots and repeat wallets', status: 'healthy', lastBeatSec: 3, ops24h: 6210 },
    { id: 'buyback', name: 'buyback', role: 'Buys $PRISM on the market', status: 'healthy', lastBeatSec: 6, ops24h: 318 },
    { id: 'distribution', name: 'distribution', role: 'Sends free $PRISM to new holders', status: 'healthy', lastBeatSec: 5, ops24h: 984 },
    { id: 'confirm', name: 'confirm', role: 'Confirms every transaction landed', status: 'healthy', lastBeatSec: 1, ops24h: 1412 },
    { id: 'stats', name: 'stats', role: 'Checks balances against the blockchain', status: 'healthy', lastBeatSec: 8, ops24h: 288 },
    { id: 'burn', name: 'burn', role: 'Burns $PRISM forever', status: 'healthy', lastBeatSec: 7, ops24h: 194 },
    { id: 'liquidity', name: 'liquidity', role: 'Watches for graduation, then locks liquidity', status: 'healthy', lastBeatSec: 3, ops24h: 288 },
  ],
  feed: [
    {
      id: 'ev-1',
      channel: 'flare',
      tx: '5kH9vP3qR7mW2xL5nQ8cT4bY6hF1jD9sA3uV2kM8pX4wN7zE2yR6qT1bC9dF',
      timestamp: NOW - 14_000,
      solAmount: 0.42,
      tokenAmount: 312_400,
      summary: 'Burned 312,400 $PRISM (0.42 SOL buyback)',
    },
    {
      id: 'ev-2',
      channel: 'scatter',
      tx: '3mN8wQ2xK5vR9pT1bL4cY7hF6jD2sA8uV5kM3pX9wN1zE4yR8qT2bC6dF3aP',
      timestamp: NOW - 41_000,
      solAmount: 0.38,
      tokenAmount: 284_000,
      wallets: 18,
      summary: 'Sent 284,000 $PRISM to 18 new holders',
    },
    {
      id: 'ev-3',
      channel: 'depth',
      tx: '9pT4bL7cY2hF8jD5sA1uV6kM9pX3wN4zE7yR2qT8bC5dF1aP6mN3wQ9xK4vR',
      timestamp: NOW - 79_000,
      solAmount: 0.41,
      tokenAmount: 0,
      summary: 'Saved +0.41 SOL for locked liquidity (47.05 SOL total)',
    },
    {
      id: 'ev-4',
      channel: 'flare',
      tx: '2cY6hF9jD3sA7uV1kM4pX8wN2zE5yR9qT3bC7dF4aP1mN8wQ5xK2vR6pT9bL',
      timestamp: NOW - 135_000,
      solAmount: 0.55,
      tokenAmount: 409_100,
      summary: 'Burned 409,100 $PRISM (0.55 SOL buyback)',
    },
    {
      id: 'ev-5',
      channel: 'scatter',
      tx: '7jD1sA4uV8kM2pX5wN9zE3yR6qT1bC4dF8aP2mN5wQ9xK3vR7pT2bL6cY1hF',
      timestamp: NOW - 210_000,
      solAmount: 0.44,
      tokenAmount: 326_800,
      wallets: 22,
      summary: 'Sent 326,800 $PRISM to 22 new holders',
    },
  ],
};

const INITIAL_COINS: LaunchedCoin[] = [
  {
    mint: 'LUX8aK2mN5vR9qT4wL1cY7bH3jF6dZ2nA9pQ4prsm',
    name: 'Lux Optical',
    symbol: 'LUX',
    description: 'The first coin to graduate on PRISM. Its fees burn supply, find new holders and lock liquidity, all on autopilot.',
    imageUrl: null,
    accentColor: '#ff5a26',
    launchedAt: NOW - 1000 * 60 * 60 * 14,
    graduated: true,
    graduationPct: 100,
    marketCapUsd: 1_420_000,
    volume24hUsd: 912_000,
    feesCollectedSol: 64.2,
    flareBurnedTokens: 31_400_000,
    flareBurnedPct: 3.14,
    scatterWalletsReached: 1_940,
    depthFundSol: 21.4,
    feed: [
      {
        id: 'lux-1',
        channel: 'depth',
        tx: '4rT8bL2cY9hF1jD6sA3uV7kM5pX2wN8zE4yR1qT9bC3dF7aP5mN2wQ6xK8vR',
        timestamp: NOW - 90_000,
        solAmount: 4.2,
        tokenAmount: 1_850_000,
        summary: 'Locked 4.20 SOL + 1.85M $LUX into PumpSwap liquidity forever',
      },
      {
        id: 'lux-2',
        channel: 'flare',
        tx: '8vR3pT7bL1cY5hF9jD2sA6uV4kM8pX1wN5zE9yR3qT7bC2dF6aP4mN8wQ1xK',
        timestamp: NOW - 240_000,
        solAmount: 0.36,
        tokenAmount: 248_000,
        summary: 'Burned 248,000 $LUX (0.36 SOL buyback)',
      },
    ],
  },
  {
    mint: 'CAUS4mN7vR2qT8wL5cY1bH9jF3dZ6nA2pQ8prsm',
    name: 'Caustic',
    symbol: 'CAUSTIC',
    description: 'Light bent through Solana. No dev wallet, every fee split three ways automatically.',
    imageUrl: null,
    accentColor: '#5ce1ff',
    launchedAt: NOW - 1000 * 60 * 60 * 6,
    graduated: false,
    graduationPct: 82.4,
    marketCapUsd: 482_000,
    volume24hUsd: 384_000,
    feesCollectedSol: 28.9,
    flareBurnedTokens: 16_200_000,
    flareBurnedPct: 1.62,
    scatterWalletsReached: 892,
    depthFundSol: 9.63,
    feed: [
      {
        id: 'cau-1',
        channel: 'scatter',
        tx: '6wN2zE8yR4qT1bC5dF9aP3mN7wQ2xK6vR4pT8bL1cY5hF9jD3sA7uV2kM6pX',
        timestamp: NOW - 52_000,
        solAmount: 0.29,
        tokenAmount: 412_000,
        wallets: 14,
        summary: 'Sent 412,000 $CAUSTIC to 14 new holders',
      },
    ],
  },
  {
    mint: 'KLVN9qT3wL6cY2bH8jF4dZ1nA7pQ5mN3vR2prsm',
    name: 'Kelvin 6500',
    symbol: 'KELVIN',
    description: 'Running the PRISM engine since its first trade. Supply shrinks every day.',
    imageUrl: null,
    accentColor: '#3b6bff',
    launchedAt: NOW - 1000 * 60 * 95,
    graduated: false,
    graduationPct: 41.8,
    marketCapUsd: 138_000,
    volume24hUsd: 164_000,
    feesCollectedSol: 11.4,
    flareBurnedTokens: 7_850_000,
    flareBurnedPct: 0.785,
    scatterWalletsReached: 341,
    depthFundSol: 3.8,
    feed: [
      {
        id: 'klv-1',
        channel: 'flare',
        tx: '1bC5dF9aP3mN7wQ2xK6vR4pT8bL1cY5hF9jD3sA7uV2kM6pX4wN8zE2yR6qT',
        timestamp: NOW - 120_000,
        solAmount: 0.19,
        tokenAmount: 520_000,
        summary: 'Burned 520,000 $KELVIN (0.19 SOL buyback)',
      },
    ],
  },
];

export const SAMPLE_WALLETS: Record<string, WalletCheckResult> = {
  '7xKp9vR3mW2nQ8cT4bY6hF1jD9sA3uV2kM8pX4wN7zE2': {
    address: '7xKp9vR3mW2nQ8cT4bY6hF1jD9sA3uV2kM8pX4wN7zE2',
    received: true,
    amountTokens: 16_420,
    receivedAt: NOW - 1000 * 60 * 38,
    tx: '3mN8wQ2xK5vR9pT1bL4cY7hF6jD2sA8uV5kM3pX9wN1zE4yR8qT2bC6dF3aP',
    stillHolding: true,
  },
  '4nQ2wL8mR5cY1bH6jF3dZ8nA4pQ9vK7xT2sM6rP1eW5': {
    address: '4nQ2wL8mR5cY1bH6jF3dZ8nA4pQ9vK7xT2sM6rP1eW5',
    received: false,
    inQueue: true,
    reason: 'You’re an active Solana trader, so you’re lined up for an upcoming drop. Nothing to do, it lands in your wallet.',
  },
};

type PulseListener = (channel: Channel, event?: FeedEvent) => void;

interface EngineContextValue {
  snapshot: PrismSnapshot;
  coins: LaunchedCoin[];
  simPaused: boolean;
  setSimPaused: (v: boolean) => void;
  subscribePulse: (fn: PulseListener) => () => void;
  triggerRefraction: (channel?: Channel) => void;
  checkWallet: (address: string) => WalletCheckResult;
  launchCoin: (input: {
    name: string;
    symbol: string;
    description: string;
    imageUrl: string | null;
    twitter?: string;
    telegram?: string;
    website?: string;
    firstBuySol: number;
  }) => LaunchedCoin;
}

const EngineContext = createContext<EngineContextValue | null>(null);

export function EngineProvider({ children }: { children: React.ReactNode }) {
  const [snapshot, setSnapshot] = useState<PrismSnapshot>(INITIAL_SNAPSHOT);
  const [coins, setCoins] = useState<LaunchedCoin[]>(INITIAL_COINS);
  const [simPaused, setSimPaused] = useState(false);
  const listenersRef = useRef<Set<PulseListener>>(new Set());

  const subscribePulse = useCallback((fn: PulseListener) => {
    listenersRef.current.add(fn);
    return () => {
      listenersRef.current.delete(fn);
    };
  }, []);

  const emitPulse = useCallback((channel: Channel, event?: FeedEvent) => {
    listenersRef.current.forEach((fn) => fn(channel, event));
  }, []);

  const triggerRefraction = useCallback(
    (forcedChannel?: Channel) => {
      const channels: Channel[] = ['flare', 'scatter', 'depth'];
      const channel = forcedChannel ?? channels[Math.floor(Math.random() * channels.length)];
      const solAmount = Number((0.18 + Math.random() * 0.44).toFixed(2));
      const tokenAmount = Math.round((solAmount * 184.5) / 0.00248);
      const wallets = channel === 'scatter' ? 10 + Math.floor(Math.random() * 18) : undefined;

      const summary =
        channel === 'flare'
          ? `Burned ${tokenAmount.toLocaleString('en-US')} $PRISM (${solAmount.toFixed(2)} SOL buyback)`
          : channel === 'scatter'
            ? `Sent ${tokenAmount.toLocaleString('en-US')} $PRISM to ${wallets} new holders`
            : `Saved +${solAmount.toFixed(2)} SOL for locked liquidity`;

      const event: FeedEvent = {
        id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        channel,
        tx: randomTxSig(),
        timestamp: Date.now(),
        solAmount,
        tokenAmount: channel === 'depth' ? 0 : tokenAmount,
        wallets,
        summary,
      };

      setSnapshot((prev) => {
        const nextBurned = prev.flare.burnedTokens + (channel === 'flare' ? tokenAmount : 0);
        const nextBurnedPct = Number(((nextBurned / 1_000_000_000) * 100).toFixed(3));
        const nextDepthFund = Number((prev.depth.fundSol + (channel === 'depth' ? solAmount : 0)).toFixed(2));
        const nextGradPct = Math.min(99.4, Number((prev.graduationPct + (channel === 'depth' ? 0.12 : 0.03)).toFixed(2)));
        const nextHistory = [...prev.flare.history];
        if (channel === 'flare' && nextHistory.length > 0) {
          const last = nextHistory[nextHistory.length - 1];
          nextHistory[nextHistory.length - 1] = {
            ...last,
            cumulativeTokens: nextBurned,
            solSpent: Number((last.solSpent + solAmount).toFixed(2)),
          };
        }

        return {
          ...prev,
          graduationPct: nextGradPct,
          fees: {
            ...prev.fees,
            grossSol: Number((prev.fees.grossSol + solAmount * 1.03).toFixed(2)),
            netSol: Number((prev.fees.netSol + solAmount).toFixed(2)),
            networkFeesSol: Number((prev.fees.networkFeesSol + 0.004).toFixed(3)),
            tokenRentSol: Number((prev.fees.tokenRentSol + (channel === 'scatter' ? 0.012 : 0)).toFixed(3)),
          },
          flare:
            channel === 'flare'
              ? {
                  ...prev.flare,
                  burnedTokens: nextBurned,
                  burnedPct: nextBurnedPct,
                  burns: prev.flare.burns + 1,
                  boughtSol: Number((prev.flare.boughtSol + solAmount).toFixed(2)),
                  waitingSol: Number((0.08 + Math.random() * 0.22).toFixed(2)),
                  history: nextHistory,
                }
              : prev.flare,
          scatter:
            channel === 'scatter'
              ? {
                  ...prev.scatter,
                  walletsReached: prev.scatter.walletsReached + (wallets ?? 12),
                  stillHolding: prev.scatter.stillHolding + Math.round((wallets ?? 12) * 0.72),
                  holdersNow: prev.scatter.holdersNow + Math.round((wallets ?? 12) * 0.8),
                  queueCount: Math.max(120, prev.scatter.queueCount - (wallets ?? 12) + Math.floor(Math.random() * 24)),
                  boughtSol: Number((prev.scatter.boughtSol + solAmount).toFixed(2)),
                  tokensSent: prev.scatter.tokensSent + tokenAmount,
                  waitingSol: Number((0.06 + Math.random() * 0.18).toFixed(2)),
                }
              : prev.scatter,
          depth:
            channel === 'depth'
              ? {
                  ...prev.depth,
                  fundSol: nextDepthFund,
                }
              : prev.depth,
          feed: [event, ...prev.feed].slice(0, 30),
        };
      });

      emitPulse(channel, event);
    },
    [emitPulse],
  );

  useEffect(() => {
    if (simPaused) return;
    const timer = setInterval(() => {
      triggerRefraction();
    }, 6500);
    return () => clearInterval(timer);
  }, [simPaused, triggerRefraction]);

  const checkWallet = useCallback((raw: string): WalletCheckResult => {
    const address = raw.trim();
    if (SAMPLE_WALLETS[address]) return SAMPLE_WALLETS[address];
    if (address.length < 32 || address.length > 48) {
      return {
        address,
        received: false,
        reason: 'Not a valid Solana wallet address.',
      };
    }
    // Deterministic demo check for any valid-looking base58 address
    const hash = address.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    if (hash % 3 === 0) {
      return {
        address,
        received: true,
        amountTokens: 12_000 + (hash % 9) * 1_450,
        receivedAt: Date.now() - 1000 * 60 * (15 + (hash % 180)),
        tx: randomTxSig(),
        stillHolding: hash % 2 === 0,
      };
    }
    if (hash % 3 === 1) {
      return {
        address,
        received: false,
        inQueue: true,
        reason: 'You’re an active Solana trader, so you’re lined up for an upcoming drop. Nothing to do, it lands in your wallet.',
      };
    }
    return {
      address,
      received: false,
      inQueue: false,
      reason: 'No drop yet. Wallets that trade a few different Solana tokens join the line automatically.',
    };
  }, []);

  const launchCoin = useCallback(
    (input: {
      name: string;
      symbol: string;
      description: string;
      imageUrl: string | null;
      twitter?: string;
      telegram?: string;
      website?: string;
      firstBuySol: number;
    }): LaunchedCoin => {
      const mint = randomMint();
      const accents = ['#ff5a26', '#5ce1ff', '#3b6bff'];
      const coin: LaunchedCoin = {
        mint,
        name: input.name,
        symbol: input.symbol.toUpperCase().replace(/^\$/, ''),
        description: input.description,
        imageUrl: input.imageUrl,
        accentColor: accents[coins.length % accents.length],
        twitter: input.twitter || undefined,
        telegram: input.telegram || undefined,
        website: input.website || undefined,
        launchedAt: Date.now(),
        graduated: false,
        graduationPct: Math.min(18, Number((2.4 + input.firstBuySol * 1.9).toFixed(1))),
        marketCapUsd: Math.round(5_800 + input.firstBuySol * 2_400),
        volume24hUsd: Math.round(input.firstBuySol * 184.5),
        feesCollectedSol: Number((input.firstBuySol * 0.01).toFixed(3)),
        flareBurnedTokens: 0,
        flareBurnedPct: 0,
        scatterWalletsReached: 0,
        depthFundSol: 0,
        feed: [
          {
            id: `launch-${Date.now()}`,
            channel: 'depth',
            tx: randomTxSig(),
            timestamp: Date.now(),
            solAmount: 0.01,
            tokenAmount: 0,
            summary: `Engine seeded with 0.01 SOL · $${input.symbol.toUpperCase()} live on pump.fun`,
          },
        ],
      };
      setCoins((prev) => [coin, ...prev]);
      return coin;
    },
    [coins.length],
  );

  return (
    <EngineContext.Provider
      value={{
        snapshot,
        coins,
        simPaused,
        setSimPaused,
        subscribePulse,
        triggerRefraction,
        checkWallet,
        launchCoin,
      }}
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
