import { db } from '@/lib/db';

export async function listSetups() {
  return db.setup.findMany({
    orderBy: { name: 'asc' },
  });
}

type SetupTradeMetrics = {
  rrRatio: number;
  profitPercent: number;
  followPlan: boolean;
  isWin: boolean;
};

export type SetupSummary = {
  id: string;
  setupId: number | null;
  name: string;
  description: string | null;
  coverImage: string | null;
  tradeCount: number;
  winRate: number;
  avgRR: number;
  netProfitPercent: number;
  followPlanRate: number;
  isFallback: boolean;
};

const round = (value: number, fractionDigits = 1) => Number(value.toFixed(fractionDigits));

const summarizeSetupTrades = (trades: SetupTradeMetrics[]) => {
  if (trades.length === 0) {
    return {
      tradeCount: 0,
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
    tradeCount: trades.length,
    winRate: round((winCount / trades.length) * 100),
    avgRR: round(rrSum / trades.length, 2),
    netProfitPercent: round(netProfit),
    followPlanRate: round((followPlanCount / trades.length) * 100),
  };
};

export async function listSetupSummaries(): Promise<SetupSummary[]> {
  const [setups, unassignedTrades] = await Promise.all([
    db.setup.findMany({
      orderBy: { name: 'asc' },
      include: {
        trades: {
          select: {
            rrRatio: true,
            profitPercent: true,
            followPlan: true,
            isWin: true,
          },
        },
      },
    }),
    db.trade.findMany({
      where: { setupId: null },
      select: {
        rrRatio: true,
        profitPercent: true,
        followPlan: true,
        isWin: true,
      },
    }),
  ]);

  const summaries: SetupSummary[] = setups.map((setup) => ({
    id: String(setup.id),
    setupId: setup.id,
    name: setup.name,
    description: setup.description,
    coverImage: setup.coverImage,
    ...summarizeSetupTrades(setup.trades),
    isFallback: false,
  }));

  if (unassignedTrades.length > 0) {
    summaries.push({
      id: 'none',
      setupId: null,
      name: 'None',
      description: 'Trades without an assigned setup.',
      coverImage: null,
      ...summarizeSetupTrades(unassignedTrades),
      isFallback: true,
    });
  }

  return summaries;
}

export async function createSetup(input: {
  name: string;
  description?: string | null;
  coverImage?: string | null;
}) {
  return db.setup.create({
    data: {
      name: input.name,
      description: input.description ?? null,
      coverImage: input.coverImage ?? null,
    },
  });
}
