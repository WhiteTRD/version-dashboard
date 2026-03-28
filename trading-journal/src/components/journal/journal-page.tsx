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
    <section
      aria-label="Journal workspace"
      className="grid gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(340px,0.95fr)]"
    >
      <header className="lg:col-span-2 flex flex-wrap items-end justify-between gap-4 rounded-3xl border border-emerald-400/10 bg-[rgba(8,12,18,0.78)] p-5 shadow-[0_0_0_1px_rgba(143,255,208,0.04)_inset]">
        <div className="space-y-2">
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-400">Journal</p>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-50">Trade blotter workspace</h1>
          <p className="max-w-2xl text-sm leading-6 text-slate-400">
            Command bar, blotter, and inspector shell for live trade review.
          </p>
        </div>
        <div className="rounded-full border border-emerald-400/15 bg-emerald-400/8 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-200">
          Skeleton
        </div>
      </header>

      <div className="lg:col-span-2">
        <FilterBar />
      </div>

      <section aria-label="Trade blotter" className="grid gap-4">
        <QuickStatsStrip stats={stats} />
        <TradesTable trades={trades} />
      </section>

      <section
        aria-label="Trade inspector"
        className="flex min-h-[420px] flex-col justify-between rounded-3xl border border-emerald-400/10 bg-[rgba(8,12,18,0.72)] p-5 shadow-[0_0_0_1px_rgba(143,255,208,0.04)_inset]"
      >
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Inspector</p>
          <h2 className="text-lg font-semibold tracking-tight text-slate-50">Trade details placeholder</h2>
          <p className="max-w-sm text-sm leading-6 text-slate-400">
            Select a trade later to surface notes, artifacts, and execution context here.
          </p>
        </div>
        <div className="mt-8 rounded-2xl border border-dashed border-slate-700/80 bg-slate-950/55 p-4 text-sm text-slate-400">
          Inspector placeholder
        </div>
      </section>
    </section>
  );
}
