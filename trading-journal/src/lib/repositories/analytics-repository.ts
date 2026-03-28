import type { PairMarketType, TradePosition } from '@prisma/client';
import { db } from '@/lib/db';
import type { PerformanceMetricTrade } from '@/lib/repositories/performance-metrics';
import { summarizePerformanceMetrics } from '@/lib/repositories/performance-metrics';
import type { SetupSummary } from '@/lib/repositories/setups-repository';
import { listSetupSummaries } from '@/lib/repositories/setups-repository';

type OverviewTrade = PerformanceMetricTrade;

type PositionTrade = PerformanceMetricTrade & {
  position: TradePosition | string;
};

type EquityTrade = {
  id: number;
  dateTime: Date;
  profitPercent: number;
};

type MistakeRef = { name: string } | string;
type MistakeTrade = {
  mistakes: MistakeRef[];
};

type PairMetricTrade = PerformanceMetricTrade & {
  pair: string;
  marketType: PairMarketType | null;
};

type MarketTypeMetricTrade = PerformanceMetricTrade & {
  marketType: PairMarketType | null;
};

type AnalyticsTradeRecord = {
  id: number;
  dateTime: Date;
  pair: string;
  position: TradePosition;
  rrRatio: number;
  profitPercent: number;
  followPlan: boolean;
  isWin: boolean;
  mistakes: Array<{ name: string }>;
  setup: { name: string } | null;
};

type PositionsTradeRecord = {
  position: TradePosition;
  rrRatio: number;
  profitPercent: number;
  followPlan: boolean;
  isWin: boolean;
};

type PairCatalogRecord = {
  symbol: string;
  marketType: PairMarketType;
};

export type OverviewSummary = {
  totalTrades: number;
  winRate: number;
  avgRR: number;
  netProfitPercent: number;
  followPlanRate: number;
};

export type EquityPoint = {
  tradeId: number;
  timestamp: number;
  label: string;
  equity: number;
  profitPercent: number;
};

export type MistakeBreakdownRow = {
  name: string;
  count: number;
  tradeRate: number;
};

export type PositionStatsRow = {
  position: 'Long' | 'Short';
  trades: number;
  winRate: number;
  avgRR: number;
  netProfitPercent: number;
  followPlanRate: number;
};

export type PairPerformanceRow = {
  pair: string;
  marketType: 'FX' | 'Crypto' | 'Unmapped';
  trades: number;
  winRate: number;
  avgRR: number;
  netProfitPercent: number;
  followPlanRate: number;
};

export type MarketTypeBreakdownRow = {
  marketType: 'FX' | 'Crypto' | 'Unmapped';
  trades: number;
  winRate: number;
  avgRR: number;
  netProfitPercent: number;
  followPlanRate: number;
};

export type AnalyticsViewData = {
  overview: OverviewSummary;
  equitySeries: EquityPoint[];
  mistakes: MistakeBreakdownRow[];
  pairPerformance: PairPerformanceRow[];
  marketTypePerformance: MarketTypeBreakdownRow[];
  positions: PositionStatsRow[];
  setupPerformance: SetupSummary[];
};

export type PositionsViewData = {
  overview: OverviewSummary;
  rows: PositionStatsRow[];
};

const round = (value: number, fractionDigits = 1) => Number(value.toFixed(fractionDigits));

const normalizeMistakeName = (mistake: MistakeRef) => (typeof mistake === 'string' ? mistake.trim() : mistake.name.trim());

const toMetricTrade = (trade: PerformanceMetricTrade): PerformanceMetricTrade => ({
  rrRatio: trade.rrRatio,
  profitPercent: trade.profitPercent,
  followPlan: trade.followPlan,
  isWin: trade.isWin,
});

const toMarketTypeLabel = (
  marketType: PairMarketType | null | undefined,
): PairPerformanceRow['marketType'] => {
  if (marketType === 'FX') {
    return 'FX';
  }

  if (marketType === 'CRYPTO') {
    return 'Crypto';
  }

  return 'Unmapped';
};

async function listPairCatalogRecords(): Promise<PairCatalogRecord[]> {
  return db.pair.findMany({
    orderBy: { symbol: 'asc' },
    select: {
      symbol: true,
      marketType: true,
    },
  });
}

async function listAnalyticsTrades(): Promise<AnalyticsTradeRecord[]> {
  return db.trade.findMany({
    orderBy: { dateTime: 'asc' },
    select: {
      id: true,
      dateTime: true,
      pair: true,
      position: true,
      rrRatio: true,
      profitPercent: true,
      followPlan: true,
      isWin: true,
      mistakes: {
        select: {
          name: true,
        },
      },
      setup: {
        select: {
          name: true,
        },
      },
    },
  });
}

async function listPositionMetricTrades(): Promise<PositionsTradeRecord[]> {
  return db.trade.findMany({
    select: {
      position: true,
      rrRatio: true,
      profitPercent: true,
      followPlan: true,
      isWin: true,
    },
  });
}

export function summarizeOverview(trades: OverviewTrade[]): OverviewSummary {
  const summary = summarizePerformanceMetrics(trades);

  return {
    totalTrades: summary.tradeCount,
    winRate: summary.winRate,
    avgRR: summary.avgRR,
    netProfitPercent: summary.netProfitPercent,
    followPlanRate: summary.followPlanRate,
  };
}

export function buildEquitySeries(trades: EquityTrade[]): EquityPoint[] {
  const ordered = [...trades].sort((left, right) => {
    const timeDiff = left.dateTime.getTime() - right.dateTime.getTime();
    return timeDiff !== 0 ? timeDiff : left.id - right.id;
  });

  let equity = 0;

  return ordered.map((trade) => {
    equity += trade.profitPercent;

    return {
      tradeId: trade.id,
      timestamp: trade.dateTime.getTime(),
      label: trade.dateTime.toISOString().slice(0, 10),
      equity: round(equity, 2),
      profitPercent: round(trade.profitPercent, 2),
    };
  });
}

export function summarizeMistakesBreakdown(trades: MistakeTrade[]): MistakeBreakdownRow[] {
  if (trades.length === 0) {
    return [];
  }

  const counts = new Map<string, number>();

  for (const trade of trades) {
    const uniqueMistakes = new Set(
      trade.mistakes
        .map((mistake) => normalizeMistakeName(mistake))
        .filter((name) => name.length > 0),
    );

    for (const name of uniqueMistakes) {
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .map(([name, count]) => ({
      name,
      count,
      tradeRate: round((count / trades.length) * 100),
    }))
    .sort((left, right) => (right.count === left.count ? left.name.localeCompare(right.name) : right.count - left.count));
}

export function summarizePairRows(trades: PairMetricTrade[]): PairPerformanceRow[] {
  const buckets = new Map<
    string,
    {
      marketType: PairMarketType | null;
      trades: PerformanceMetricTrade[];
    }
  >();

  for (const trade of trades) {
    const pair = trade.pair.trim().toUpperCase();

    if (pair.length === 0) {
      continue;
    }

    const bucket = buckets.get(pair) ?? {
      marketType: trade.marketType,
      trades: [],
    };

    bucket.marketType = bucket.marketType ?? trade.marketType;
    bucket.trades.push(toMetricTrade(trade));
    buckets.set(pair, bucket);
  }

  return [...buckets.entries()]
    .map(([pair, bucket]) => {
      const summary = summarizePerformanceMetrics(bucket.trades);

      return {
        pair,
        marketType: toMarketTypeLabel(bucket.marketType),
        trades: summary.tradeCount,
        winRate: summary.winRate,
        avgRR: summary.avgRR,
        netProfitPercent: summary.netProfitPercent,
        followPlanRate: summary.followPlanRate,
      };
    })
    .sort((left, right) => {
      if (right.netProfitPercent !== left.netProfitPercent) {
        return right.netProfitPercent - left.netProfitPercent;
      }

      if (right.trades !== left.trades) {
        return right.trades - left.trades;
      }

      return left.pair.localeCompare(right.pair);
    });
}

export function summarizeMarketTypeRows(trades: MarketTypeMetricTrade[]): MarketTypeBreakdownRow[] {
  const buckets = new Map<PairPerformanceRow['marketType'], PerformanceMetricTrade[]>();

  for (const trade of trades) {
    const label = toMarketTypeLabel(trade.marketType);
    const bucket = buckets.get(label) ?? [];
    bucket.push(toMetricTrade(trade));
    buckets.set(label, bucket);
  }

  const sortOrder: Record<MarketTypeBreakdownRow['marketType'], number> = {
    FX: 0,
    Crypto: 1,
    Unmapped: 2,
  };

  return [...buckets.entries()]
    .map(([marketType, bucket]) => {
      const summary = summarizePerformanceMetrics(bucket);

      return {
        marketType,
        trades: summary.tradeCount,
        winRate: summary.winRate,
        avgRR: summary.avgRR,
        netProfitPercent: summary.netProfitPercent,
        followPlanRate: summary.followPlanRate,
      };
    })
    .sort((left, right) => {
      if (right.trades !== left.trades) {
        return right.trades - left.trades;
      }

      return sortOrder[left.marketType] - sortOrder[right.marketType];
    });
}

export function summarizePositionRows(trades: PositionTrade[]): PositionStatsRow[] {
  const longTrades: PerformanceMetricTrade[] = [];
  const shortTrades: PerformanceMetricTrade[] = [];

  for (const trade of trades) {
    const metricTrade = toMetricTrade(trade);

    if (trade.position === 'LONG') {
      longTrades.push(metricTrade);
      continue;
    }

    if (trade.position === 'SHORT') {
      shortTrades.push(metricTrade);
      continue;
    }

    throw new Error(`Invalid trade position: ${String(trade.position)}`);
  }

  const buildRow = (position: 'Long' | 'Short', bucket: PerformanceMetricTrade[]): PositionStatsRow => {
    const summary = summarizePerformanceMetrics(bucket);

    return {
      position,
      trades: summary.tradeCount,
      winRate: summary.winRate,
      avgRR: summary.avgRR,
      netProfitPercent: summary.netProfitPercent,
      followPlanRate: summary.followPlanRate,
    };
  };

  return [buildRow('Long', longTrades), buildRow('Short', shortTrades)];
}

export async function getAnalyticsViewData(): Promise<AnalyticsViewData> {
  const [trades, pairCatalog, setupPerformance] = await Promise.all([
    listAnalyticsTrades(),
    listPairCatalogRecords(),
    listSetupSummaries(),
  ]);
  const pairMarketTypeMap = new Map(pairCatalog.map((pair) => [pair.symbol.toUpperCase(), pair.marketType]));
  const enrichedTrades = trades.map((trade) => ({
    ...trade,
    marketType: pairMarketTypeMap.get(trade.pair.trim().toUpperCase()) ?? null,
  }));

  return {
    overview: summarizeOverview(trades),
    equitySeries: buildEquitySeries(trades),
    mistakes: summarizeMistakesBreakdown(trades),
    pairPerformance: summarizePairRows(enrichedTrades),
    marketTypePerformance: summarizeMarketTypeRows(enrichedTrades),
    positions: summarizePositionRows(trades),
    setupPerformance,
  };
}

export async function getPositionsViewData(): Promise<PositionsViewData> {
  const trades = await listPositionMetricTrades();

  return {
    overview: summarizeOverview(trades),
    rows: summarizePositionRows(trades),
  };
}
