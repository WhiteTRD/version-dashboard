import { AppShell } from '@/components/app-shell';
import type { JournalStats, JournalTrade } from '@/components/journal/journal-page';
import { JournalPage } from '@/components/journal/journal-page';
import { listTrades } from '@/lib/repositories/trades-repository';
import { parseStoredArtifactBlocks } from '@/lib/validation/artifact-schema';

export const dynamic = 'force-dynamic';

const round = (value: number, fractionDigits = 1) => Number(value.toFixed(fractionDigits));

const calculateStats = (trades: JournalTrade[]): JournalStats => {
  const totalTrades = trades.length;

  if (totalTrades === 0) {
    return {
      trades: 0,
      winRate: 0,
      avgRR: 0,
      netProfit: 0,
      followPlan: 0,
    };
  }

  const winCount = trades.filter((trade) => trade.isWin).length;
  const followPlanCount = trades.filter((trade) => trade.followPlan).length;
  const rrSum = trades.reduce((sum, trade) => sum + trade.rrRatio, 0);
  const netProfit = trades.reduce((sum, trade) => sum + trade.profitPercent, 0);

  return {
    trades: totalTrades,
    winRate: round((winCount / totalTrades) * 100),
    avgRR: round(rrSum / totalTrades, 2),
    netProfit: round(netProfit),
    followPlan: round((followPlanCount / totalTrades) * 100),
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

  return (
    <AppShell>
      <JournalPage trades={mappedTrades} stats={stats} />
    </AppShell>
  );
}
