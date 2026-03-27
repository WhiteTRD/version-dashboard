import { beforeEach, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  setupFindMany: vi.fn(),
}));

vi.mock('@/lib/db', () => ({
  db: {
    setup: {
      findMany: mocks.setupFindMany,
    },
  },
}));

import { listSetupSummaries } from '@/lib/repositories/setups-repository';

beforeEach(() => {
  mocks.setupFindMany.mockReset();
});

test('aggregates setup stats from live trade values and preserves zero-trade setups', async () => {
  mocks.setupFindMany.mockResolvedValue([
    {
      id: 1,
      name: 'Setup A',
      description: 'Momentum pullback',
      coverImage: 'https://cdn.example.com/cover-a.png',
      trades: [
        { rrRatio: 2, profitPercent: 1.5, followPlan: true, isWin: true },
        { rrRatio: -1, profitPercent: -1, followPlan: true, isWin: false },
        { rrRatio: 1.25, profitPercent: 0.8, followPlan: false, isWin: true },
      ],
    },
    {
      id: 2,
      name: 'Setup B',
      description: null,
      coverImage: null,
      trades: [],
    },
  ]);

  const summaries = await listSetupSummaries();

  expect(mocks.setupFindMany).toHaveBeenCalledTimes(1);
  expect(summaries).toEqual([
    {
      id: '1',
      setupId: 1,
      name: 'Setup A',
      description: 'Momentum pullback',
      coverImage: 'https://cdn.example.com/cover-a.png',
      tradeCount: 3,
      winRate: 66.7,
      avgRR: 0.75,
      netProfitPercent: 1.3,
      followPlanRate: 66.7,
    },
    {
      id: '2',
      setupId: 2,
      name: 'Setup B',
      description: null,
      coverImage: null,
      tradeCount: 0,
      winRate: 0,
      avgRR: 0,
      netProfitPercent: 0,
      followPlanRate: 0,
    },
  ]);
});
