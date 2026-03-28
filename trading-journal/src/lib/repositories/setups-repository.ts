import { db } from '@/lib/db';
import { summarizePerformanceMetrics } from '@/lib/repositories/performance-metrics';

export async function listSetups() {
  return db.setup.findMany({
    orderBy: { name: 'asc' },
  });
}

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
};

export async function listSetupSummaries(): Promise<SetupSummary[]> {
  const setups = await db.setup.findMany({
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
  });

  const summaries: SetupSummary[] = setups.map((setup) => ({
    id: String(setup.id),
    setupId: setup.id,
    name: setup.name,
    description: setup.description,
    coverImage: setup.coverImage,
    ...summarizePerformanceMetrics(setup.trades),
  }));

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

export async function updateSetup(
  id: number,
  input: {
    name: string;
    description?: string | null;
    coverImage?: string | null;
  },
) {
  return db.setup.update({
    where: { id },
    data: {
      name: input.name,
      description: input.description ?? null,
      coverImage: input.coverImage ?? null,
    },
  });
}
