import type { SetupSummary } from '@/lib/repositories/setups-repository';
import { listSetupSummaries } from '@/lib/repositories/setups-repository';
import { listTrades, summarizePositions, type TradeLike } from '@/lib/repositories/trades-repository';

type OverviewTrade = Pick<TradeLike, 'rrRatio' | 'profitPercent' | 'followPlan' | 'isWin'>;

type EquityTrade = {
  id: number;
  dateTime: Date;
  profitPercent: number;
};

type MistakeRef = { name: string } | string;
type MistakeTrade = {
  mistakes: MistakeRef[];
};

type LoadedTrade = Awaited<ReturnType<typeof listTrades>>[number];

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

const mapTradeInputs = (trades: LoadedTrade[]) => {
  const overviewTrades: OverviewTrade[] = [];
  const equityTrades: EquityTrade[] = [];
  const mistakeTrades: MistakeTrade[] = [];
  const positionTrades: TradeLike[] = [];

  for (const trade of trades) {
    overviewTrades.push({
      rrRatio: trade.rrRatio,
      profitPercent: trade.profitPercent,
      followPlan: trade.followPlan,
      isWin: trade.isWin,
    });

    equityTrades.push({
      id: trade.id,
      dateTime: trade.dateTime,
      profitPercent: trade.profitPercent,
    });

    mistakeTrades.push({
      mistakes: trade.mistakes.map((mistake) => mistake.name),
    });

    positionTrades.push({
      position: trade.position,
      rrRatio: trade.rrRatio,
      profitPercent: trade.profitPercent,
      followPlan: trade.followPlan,
      isWin: trade.isWin,
    });
  }

  return { overviewTrades, equityTrades, mistakeTrades, positionTrades };
};

const normalizeMistakeName = (mistake: MistakeRef) => (typeof mistake === 'string' ? mistake.trim() : mistake.name.trim());

export function summarizeOverview(trades: OverviewTrade[]): OverviewSummary {
  if (trades.length === 0) {
    return {
      totalTrades: 0,
      winRate: 0,
      avgRR: 0,
      netProfitPercent: 0,
      followPlanRate: 0,
    };
  }

  const winCount = trades.filter((trade) => trade.isWin).length;
  const followPlanCount = trades.filter((trade) => trade.followPlan).length;
  const rrSum = trades.reduce((sum, trade) => sum + trade.rrRatio, 0);
  const netProfit = trades.reduce((sum, trade) => sum + trade.profitPercent, 0);

  return {
    totalTrades: trades.length,
    winRate: round((winCount / trades.length) * 100),
    avgRR: round(rrSum / trades.length, 2),
    netProfitPercent: round(netProfit),
    followPlanRate: round((followPlanCount / trades.length) * 100),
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

export function summarizePositionRows(trades: TradeLike[]): PositionStatsRow[] {
  const summary = summarizePositions(trades);

  const toRow = (position: 'Long' | 'Short', bucket: (typeof summary)['long']): PositionStatsRow => {
    const tradesAmount = bucket.tradeAmount;
    const followPlanRate = tradesAmount === 0 ? 0 : round((bucket.followPlanCount / tradesAmount) * 100);
    const avgRR = tradesAmount === 0 ? 0 : round(bucket.sumRR / tradesAmount, 2);

    return {
      position,
      trades: tradesAmount,
      winRate: bucket.winRate,
      avgRR,
      netProfitPercent: round(bucket.profitPercent),
      followPlanRate,
    };
  };

  return [toRow('Long', summary.long), toRow('Short', summary.short)];
}

export async function getAnalyticsViewData(): Promise<AnalyticsViewData> {
  const [trades, setupPerformance] = await Promise.all([listTrades(), listSetupSummaries()]);
  const mapped = mapTradeInputs(trades);

  return {
    overview: summarizeOverview(mapped.overviewTrades),
    equitySeries: buildEquitySeries(mapped.equityTrades),
    mistakes: summarizeMistakesBreakdown(mapped.mistakeTrades),
    positions: summarizePositionRows(mapped.positionTrades),
    setupPerformance,
  };
}

export async function getPositionsViewData(): Promise<PositionsViewData> {
  const trades = await listTrades();
  const mapped = mapTradeInputs(trades);

  return {
    overview: summarizeOverview(mapped.overviewTrades),
    rows: summarizePositionRows(mapped.positionTrades),
  };
}
