import { PositionsStatsTable } from '@/components/analytics/positions-stats-table';
import { AppShell } from '@/components/app-shell';
import { getPositionsViewData } from '@/lib/repositories/analytics-repository';

export const dynamic = 'force-dynamic';

export default async function PositionsRoutePage() {
  const positions = await getPositionsViewData();

  return (
    <AppShell>
      <section className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500">Positions</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Long vs short performance</h1>
            </div>
            <div className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm">
              {positions.overview.totalTrades} total trades
            </div>
          </div>
          <p className="max-w-2xl text-sm leading-6 text-slate-600">
            Dedicated side-by-side view for directional edge, discipline, and distribution between long and short entries.
          </p>
        </div>

        <PositionsStatsTable rows={positions.rows} />
      </section>
    </AppShell>
  );
}
