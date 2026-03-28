import { summarizePositions } from '@/lib/repositories/trades-repository';

test('summarizes long and short trades separately', () => {
  const summary = summarizePositions([
    { position: 'LONG', rrRatio: 0.105, profitPercent: 0.105, followPlan: true, isWin: true },
    { position: 'LONG', rrRatio: 0.105, profitPercent: 0.105, followPlan: false, isWin: false },
    { position: 'SHORT', rrRatio: -0.105, profitPercent: -0.105, followPlan: false, isWin: false },
    { position: 'SHORT', rrRatio: -0.105, profitPercent: -0.105, followPlan: true, isWin: true },
  ]);

  expect(summary.long.tradeAmount).toBe(2);
  expect(summary.long.winRate).toBe(50);
  expect(summary.long.followPlanCount).toBe(1);
  expect(summary.long.sumRR).toBe(0.21);
  expect(summary.long.profitPercent).toBe(0.21);

  expect(summary.short.tradeAmount).toBe(2);
  expect(summary.short.winRate).toBe(50);
  expect(summary.short.followPlanCount).toBe(1);
  expect(summary.short.sumRR).toBe(-0.21);
  expect(summary.short.profitPercent).toBe(-0.21);
});

test('rejects invalid position values', () => {
  expect(() =>
    summarizePositions([
      { position: 'LONG', rrRatio: 1, profitPercent: 1, followPlan: true, isWin: true },
      { position: 'MAYBE', rrRatio: 1, profitPercent: 1, followPlan: false, isWin: false },
    ]),
  ).toThrow('Invalid trade position: MAYBE');
});
