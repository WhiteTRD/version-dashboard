import {
  buildEquitySeries,
  summarizeMarketTypeRows,
  summarizeMistakesBreakdown,
  summarizeOverview,
  summarizePairRows,
  summarizePositionRows,
} from '@/lib/repositories/analytics-repository';

test('derives top-level metrics from trades', () => {
  const result = summarizeOverview([
    { rrRatio: 2.2, profitPercent: 1.8, followPlan: true, isWin: true },
    { rrRatio: -1, profitPercent: -1, followPlan: false, isWin: false },
  ]);

  expect(result.totalTrades).toBe(2);
  expect(result.winRate).toBe(50);
  expect(result.avgRR).toBe(0.6);
  expect(result.netProfitPercent).toBe(0.8);
  expect(result.followPlanRate).toBe(50);
});

test('builds cumulative equity series sorted by trade date', () => {
  const series = buildEquitySeries([
    { id: 3, dateTime: new Date('2025-01-03T00:00:00Z'), profitPercent: 1 },
    { id: 1, dateTime: new Date('2025-01-01T00:00:00Z'), profitPercent: -0.5 },
    { id: 2, dateTime: new Date('2025-01-02T00:00:00Z'), profitPercent: 0.2 },
  ]);

  expect(series.map((point) => point.tradeId)).toEqual([1, 2, 3]);
  expect(series.map((point) => point.equity)).toEqual([-0.5, -0.3, 0.7]);
});

test('groups mistakes by frequency and computes occurrence rate', () => {
  const rows = summarizeMistakesBreakdown([
    { mistakes: [{ name: 'Late entry' }, { name: 'FOMO' }] },
    { mistakes: [{ name: 'Late entry' }] },
    { mistakes: [] },
  ]);

  expect(rows).toEqual([
    { name: 'Late entry', count: 2, tradeRate: 66.7 },
    { name: 'FOMO', count: 1, tradeRate: 33.3 },
  ]);
});

test('derives long and short rows with meaningful metrics', () => {
  const rows = summarizePositionRows([
    { position: 'LONG', rrRatio: 2, profitPercent: 1.2, followPlan: true, isWin: true },
    { position: 'LONG', rrRatio: -1, profitPercent: -0.2, followPlan: false, isWin: false },
    { position: 'SHORT', rrRatio: -0.5, profitPercent: -0.5, followPlan: true, isWin: false },
  ]);

  expect(rows).toEqual([
    {
      position: 'Long',
      trades: 2,
      winRate: 50,
      avgRR: 0.5,
      netProfitPercent: 1,
      followPlanRate: 50,
    },
    {
      position: 'Short',
      trades: 1,
      winRate: 0,
      avgRR: -0.5,
      netProfitPercent: -0.5,
      followPlanRate: 100,
    },
  ]);
});

test('groups pair performance with market type context', () => {
  const rows = summarizePairRows([
    { pair: 'EURUSD', marketType: 'FX', rrRatio: 2, profitPercent: 1.5, followPlan: true, isWin: true },
    { pair: 'EURUSD', marketType: 'FX', rrRatio: -1, profitPercent: -1, followPlan: false, isWin: false },
    { pair: 'BTCUSDT', marketType: 'CRYPTO', rrRatio: 1.5, profitPercent: 2.2, followPlan: true, isWin: true },
  ]);

  expect(rows).toEqual([
    {
      pair: 'BTCUSDT',
      marketType: 'Crypto',
      trades: 1,
      winRate: 100,
      avgRR: 1.5,
      netProfitPercent: 2.2,
      followPlanRate: 100,
    },
    {
      pair: 'EURUSD',
      marketType: 'FX',
      trades: 2,
      winRate: 50,
      avgRR: 0.5,
      netProfitPercent: 0.5,
      followPlanRate: 50,
    },
  ]);
});

test('groups performance by market type', () => {
  const rows = summarizeMarketTypeRows([
    { marketType: 'FX', rrRatio: 1, profitPercent: 0.5, followPlan: true, isWin: true },
    { marketType: 'CRYPTO', rrRatio: -1, profitPercent: -1.2, followPlan: false, isWin: false },
    { marketType: 'FX', rrRatio: 2, profitPercent: 1.1, followPlan: true, isWin: true },
  ]);

  expect(rows).toEqual([
    {
      marketType: 'FX',
      trades: 2,
      winRate: 100,
      avgRR: 1.5,
      netProfitPercent: 1.6,
      followPlanRate: 100,
    },
    {
      marketType: 'Crypto',
      trades: 1,
      winRate: 0,
      avgRR: -1,
      netProfitPercent: -1.2,
      followPlanRate: 0,
    },
  ]);
});
