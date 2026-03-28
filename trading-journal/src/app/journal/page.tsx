import { AppShell } from '@/components/app-shell';
import type { JournalStats, JournalTrade } from '@/components/journal/journal-page';
import { JournalPage } from '@/components/journal/journal-page';
import { summarizePerformanceMetrics } from '@/lib/repositories/performance-metrics';
import { listTrades } from '@/lib/repositories/trades-repository';
import { parseStoredArtifactBlocks } from '@/lib/validation/artifact-schema';

export const dynamic = 'force-dynamic';

const calculateStats = (trades: JournalTrade[]): JournalStats => {
  const summary = summarizePerformanceMetrics(trades);

  return {
    trades: summary.tradeCount,
    winRate: summary.winRate,
    avgRR: summary.avgRR,
    netProfit: summary.netProfitPercent,
    followPlan: summary.followPlanRate,
  };
};

export default async function JournalRoutePage() {
  const trades = await listTrades();

  const mappedTrades: JournalTrade[] = trades.map((trade) => ({
    id: trade.id,
    dateTimeIso: trade.dateTime.toISOString(),
    pair: trade.pair,
    setup: trade.setup?.name ?? '—',
    position: trade.position,
    riskPercent: trade.riskPercent,
    rrRatio: trade.rrRatio,
    followPlan: trade.followPlan,
    isWin: trade.isWin,
    profitPercent: trade.profitPercent,
    mistakes: trade.mistakes.map((mistake) => mistake.name),
    artifactBlocks: parseStoredArtifactBlocks(trade.artifact?.blocks ?? []),
  }));

  const stats = calculateStats(mappedTrades);

  const page = (
    <AppShell>
      <JournalPage trades={mappedTrades} stats={stats} />
    </AppShell>
  );

  return page;
}
