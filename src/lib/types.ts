export type Channel = 'flare' | 'scatter' | 'depth';

export interface FeedEvent {
  id: string;
  channel: Channel;
  tx: string;
  timestamp: number;
  solAmount: number;
  tokenAmount: number;
  wallets?: number;
  summary: string;
}

export interface BurnPoint {
  label: string;
  cumulativeTokens: number;
  solSpent: number;
}

export interface WorkerStatus {
  id: string;
  name: string;
  role: string;
  status: 'healthy' | 'syncing';
  lastBeatSec: number;
  ops24h: number;
}

export interface PrismSnapshot {
  symbol: string;
  mint: string;
  engineWallet: string;
  solPriceUsd: number;
  graduated: boolean;
  graduationPct: number;
  shares: {
    flare: number;
    scatter: number;
    depth: number;
  };
  fees: {
    grossSol: number;
    netSol: number;
    operatingReserveSol: number;
    networkFeesSol: number;
    tokenRentSol: number;
  };
  flare: {
    burnedTokens: number;
    burnedPct: number;
    burns: number;
    boughtSol: number;
    waitingSol: number;
    history: BurnPoint[];
  };
  scatter: {
    walletsReached: number;
    stillHolding: number;
    holdersNow: number;
    queueCount: number;
    boughtSol: number;
    tokensSent: number;
    waitingSol: number;
  };
  depth: {
    fundSol: number;
    depositedSol: number;
    tokensDeposited: number;
    lpBurnedCount: number;
    deposits: number;
    poolAddress: string | null;
  };
  market: {
    priceUsd: number;
    marketCapUsd: number;
    volume24hUsd: number;
  };
  workers: WorkerStatus[];
  feed: FeedEvent[];
}

export interface LaunchedCoin {
  mint: string;
  name: string;
  symbol: string;
  description: string;
  imageUrl: string | null;
  accentColor: string;
  twitter?: string;
  telegram?: string;
  website?: string;
  launchedAt: number;
  graduated: boolean;
  graduationPct: number;
  marketCapUsd: number;
  volume24hUsd: number;
  feesCollectedSol: number;
  flareBurnedTokens: number;
  flareBurnedPct: number;
  scatterWalletsReached: number;
  depthFundSol: number;
  feed: FeedEvent[];
}

export interface WalletCheckResult {
  address: string;
  received: boolean;
  amountTokens?: number;
  receivedAt?: number;
  tx?: string;
  stillHolding?: boolean;
  inQueue?: boolean;
  reason?: string;
}
