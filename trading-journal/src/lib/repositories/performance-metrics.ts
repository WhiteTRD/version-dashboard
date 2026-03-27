export type PerformanceMetricTrade = {
  rrRatio: number;
  profitPercent: number;
  followPlan: boolean;
  isWin: boolean;
};

export type PerformanceMetricsSummary = {
  tradeCount: number;
  winRate: number;
  avgRR: number;
  netProfitPercent: number;
  followPlanRate: number;
};

const round = (value: number, fractionDigits = 1) => Number(value.toFixed(fractionDigits));

export function summarizePerformanceMetrics(trades: PerformanceMetricTrade[]): PerformanceMetricsSummary {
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
}
