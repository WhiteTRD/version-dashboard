import type { TradePosition } from '@prisma/client';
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

type AnalyticsTradeRecord = {
  id: number;
  dateTime: Date;
  position: TradePosition;
  rrRatio: number;
  profitPercent: number;
  followPlan: boolean;
  isWin: boolean;
  mistakes: Array<{ name: string }>;
};

type PositionsTradeRecord = {
  position: TradePosition;
  rrRatio: number;
  profitPercent: number;
  followPlan: boolean;
  isWin: boolean;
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

export type AnalyticsViewData = {
  overview: OverviewSummary;
  equitySeries: EquityPoint[];
  mistakes: MistakeBreakdownRow[];
  positions: PositionStatsRow[];
  setupPerformance: SetupSummary[];
};

export type PositionsViewData = {
  overview: OverviewSummary;
  rows: PositionStatsRow[];
};

const round = (value: number, fractionDigits = 1) => Number(value.toFixed(fractionDigits));

const normalizeMistakeName = (mistake: MistakeRef) => (typeof mistake === 'string' ? mistake.trim() : mistake.name.trim());

async function listAnalyticsTrades(): Promise<AnalyticsTradeRecord[]> {
  return db.trade.findMany({
    orderBy: { dateTime: 'asc' },
    select: {
      id: true,
      dateTime: true,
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

export function summarizePositionRows(trades: PositionTrade[]): PositionStatsRow[] {
  const longTrades: PerformanceMetricTrade[] = [];
  const shortTrades: PerformanceMetricTrade[] = [];

  for (const trade of trades) {
    const metricTrade = {
      rrRatio: trade.rrRatio,
      profitPercent: trade.profitPercent,
      followPlan: trade.followPlan,
      isWin: trade.isWin,
    };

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
  const [trades, setupPerformance] = await Promise.all([listAnalyticsTrades(), listSetupSummaries()]);

  return {
    overview: summarizeOverview(trades),
    equitySeries: buildEquitySeries(trades),
    mistakes: summarizeMistakesBreakdown(trades),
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
