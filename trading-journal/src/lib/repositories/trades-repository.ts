import { db } from '@/lib/db';
import type { TradePosition } from '@prisma/client';

export type TradeLike = {
  position: TradePosition | string;
  rrRatio: number;
  profitPercent: number;
  followPlan: boolean;
  isWin: boolean;
};

export type PositionSummary = {
  tradeAmount: number;
  winRate: number;
  followPlanCount: number;
  sumRR: number;
  profitPercent: number;
};

export type PositionSummaryMap = {
  long: PositionSummary;
  short: PositionSummary;
};

const emptySummary = (): PositionSummary => ({
  tradeAmount: 0,
  winRate: 0,
  followPlanCount: 0,
  sumRR: 0,
  profitPercent: 0,
});

const round = (value: number) => Number(value.toFixed(2));

const normalizePosition = (position: TradeLike['position']) =>
  String(position).toUpperCase() === 'SHORT' ? 'short' : 'long';

const updateSummary = (summary: PositionSummary, trade: TradeLike) => {
  summary.tradeAmount += 1;
  summary.sumRR = round(summary.sumRR + trade.rrRatio);
  summary.profitPercent = round(summary.profitPercent + trade.profitPercent);
  if (trade.followPlan) {
    summary.followPlanCount += 1;
  }
  if (trade.isWin) {
    summary.winRate += 1;
  }
};

const finalizeSummary = (summary: PositionSummary) => {
  if (summary.tradeAmount === 0) {
    return summary;
  }

  return {
    ...summary,
    winRate: round((summary.winRate / summary.tradeAmount) * 100),
  };
};

export function summarizePositions(trades: TradeLike[]): PositionSummaryMap {
  const summaries = {
    long: emptySummary(),
    short: emptySummary(),
  };

  for (const trade of trades) {
    const bucket = normalizePosition(trade.position);
    updateSummary(summaries[bucket], trade);
  }

  return {
    long: finalizeSummary(summaries.long),
    short: finalizeSummary(summaries.short),
  };
}

export async function listTrades() {
  return db.trade.findMany({
    orderBy: { dateTime: 'desc' },
    include: {
      setup: true,
      artifact: {
        include: {
          blocks: {
            orderBy: { sortOrder: 'asc' },
          },
        },
      },
      mistakes: true,
    },
  });
}
