import { summarizePositions } from '@/lib/repositories/trades-repository';

test('summarizes long and short trades separately', () => {
  const summary = summarizePositions([
    { position: 'LONG', rrRatio: 2.2, profitPercent: 1.8, followPlan: true, isWin: true },
    { position: 'SHORT', rrRatio: -1, profitPercent: -1, followPlan: false, isWin: false },
  ]);

  expect(summary.long.tradeAmount).toBe(1);
  expect(summary.short.tradeAmount).toBe(1);
});
