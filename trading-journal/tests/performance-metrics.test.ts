import { summarizePerformanceMetrics } from '@/lib/repositories/performance-metrics';

test('summarizes reusable performance metrics from trade inputs', () => {
  const result = summarizePerformanceMetrics([
    { rrRatio: 2.2, profitPercent: 1.8, followPlan: true, isWin: true },
    { rrRatio: -1, profitPercent: -1, followPlan: false, isWin: false },
  ]);

  expect(result.tradeCount).toBe(2);
  expect(result.winRate).toBe(50);
  expect(result.avgRR).toBe(0.6);
  expect(result.netProfitPercent).toBe(0.8);
  expect(result.followPlanRate).toBe(50);
});
