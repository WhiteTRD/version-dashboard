import { beforeEach, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  tradeFindMany: vi.fn(),
  listSetupSummaries: vi.fn(),
}));

vi.mock('@/lib/db', () => ({
  db: {
    trade: {
      findMany: mocks.tradeFindMany,
    },
  },
}));

vi.mock('@/lib/repositories/setups-repository', () => ({
  listSetupSummaries: mocks.listSetupSummaries,
}));

import { getAnalyticsViewData, getPositionsViewData } from '@/lib/repositories/analytics-repository';

beforeEach(() => {
  mocks.tradeFindMany.mockReset();
  mocks.listSetupSummaries.mockReset();
});

test('getAnalyticsViewData uses a lean trade selector without artifacts', async () => {
  mocks.tradeFindMany.mockResolvedValue([
    {
      id: 11,
      dateTime: new Date('2025-01-09T09:30:00Z'),
      position: 'LONG',
      rrRatio: 2.2,
      profitPercent: 1.8,
      followPlan: true,
      isWin: true,
      mistakes: [{ name: 'Late entry' }],
    },
  ]);
  mocks.listSetupSummaries.mockResolvedValue([]);

  await getAnalyticsViewData();

  expect(mocks.tradeFindMany).toHaveBeenCalledTimes(1);
  const query = mocks.tradeFindMany.mock.calls[0][0];
  expect(query).toMatchObject({
    orderBy: { dateTime: 'asc' },
    select: {
      id: true,
      dateTime: true,
      position: true,
      rrRatio: true,
      profitPercent: true,
      followPlan: true,
      isWin: true,
      mistakes: { select: { name: true } },
    },
  });
  expect(query.select).not.toHaveProperty('artifact');
});

test('getPositionsViewData avoids loading mistakes and artifact fields', async () => {
  mocks.tradeFindMany.mockResolvedValue([
    {
      position: 'SHORT',
      rrRatio: -1,
      profitPercent: -0.7,
      followPlan: false,
      isWin: false,
    },
  ]);

  await getPositionsViewData();

  expect(mocks.tradeFindMany).toHaveBeenCalledTimes(1);
  const query = mocks.tradeFindMany.mock.calls[0][0];
  expect(query).toMatchObject({
    select: {
      position: true,
      rrRatio: true,
      profitPercent: true,
      followPlan: true,
      isWin: true,
    },
  });
  expect(query.select).not.toHaveProperty('mistakes');
  expect(query.select).not.toHaveProperty('artifact');
});
