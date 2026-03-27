import { FilterBar } from '@/components/journal/filter-bar';
import { QuickStatsStrip } from '@/components/journal/quick-stats-strip';
import { TradesTable } from '@/components/journal/trades-table';
import type { ArtifactBlock } from '@/lib/validation/artifact-schema';

export type JournalTrade = {
  id: number;
  dateTimeIso: string;
  pair: string;
  setup: string;
  position: 'LONG' | 'SHORT';
  riskPercent: number;
  rrRatio: number;
  followPlan: boolean;
  isWin: boolean;
  profitPercent: number;
  mistakes: string[];
  artifactBlocks: ArtifactBlock[];
};

export type JournalStats = {
  trades: number;
  winRate: number;
  avgRR: number;
  netProfit: number;
  followPlan: number;
};

type JournalPageProps = {
  trades: JournalTrade[];
  stats: JournalStats;
};

export function JournalPage({ trades, stats }: JournalPageProps) {
  return (
    <section className="space-y-6">
      <div className="space-y-2">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500">Journal</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Trade ledger</h1>
          </div>
          <div className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm">
            Desktop-first view
          </div>
        </div>
        <p className="max-w-2xl text-sm leading-6 text-slate-600">
          Fast manual entry first, then deeper review through artifact pages and analytics.
        </p>
      </div>

      <FilterBar />
      <QuickStatsStrip stats={stats} />
      <TradesTable trades={trades} />
    </section>
  );
}
