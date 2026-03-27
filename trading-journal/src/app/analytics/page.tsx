import { EquityChart } from '@/components/analytics/equity-chart';
import { MistakesBreakdown } from '@/components/analytics/mistakes-breakdown';
import { OverviewCards } from '@/components/analytics/overview-cards';
import { PositionsStatsTable } from '@/components/analytics/positions-stats-table';
import { AppShell } from '@/components/app-shell';
import { getAnalyticsViewData } from '@/lib/repositories/analytics-repository';

export const dynamic = 'force-dynamic';

const formatPercent = (value: number) => `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;

export default async function AnalyticsRoutePage() {
  const analytics = await getAnalyticsViewData();
  const topSetups = [...analytics.setupPerformance]
    .sort((left, right) => {
      if (right.netProfitPercent !== left.netProfitPercent) {
        return right.netProfitPercent - left.netProfitPercent;
      }

      if (right.tradeCount !== left.tradeCount) {
        return right.tradeCount - left.tradeCount;
      }

      return left.name.localeCompare(right.name);
    })
    .slice(0, 5);

  return (
    <AppShell>
      <section className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500">Analytics</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Performance dashboard</h1>
            </div>
            <div className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm">
              Derived from live journal trades
            </div>
          </div>
          <p className="max-w-2xl text-sm leading-6 text-slate-600">
            Compact review of core performance, risk discipline, position bias, and common execution errors.
          </p>
        </div>

        <OverviewCards overview={analytics.overview} />

        <div className="grid gap-6 xl:grid-cols-3">
          <div className="xl:col-span-2">
            <EquityChart points={analytics.equitySeries} />
          </div>
          <MistakesBreakdown rows={analytics.mistakes} />
        </div>

        <div className="grid gap-6 xl:grid-cols-5">
          <div className="xl:col-span-3">
            <PositionsStatsTable rows={analytics.positions} />
          </div>
          <section className="xl:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Top setups by net profit</h2>
            <div className="mt-4 space-y-3">
              {topSetups.length === 0 ? (
                <p className="text-sm text-slate-500">No setup data yet.</p>
              ) : (
                topSetups.map((setup) => (
                  <article key={setup.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-slate-900">{setup.name}</p>
                      <p className="text-xs font-medium text-slate-500">{setup.tradeCount} trades</p>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-slate-600">
                      <span>Win: {setup.winRate.toFixed(1)}%</span>
                      <span>Avg RR: {setup.avgRR.toFixed(2)}R</span>
                      <span>Net: {formatPercent(setup.netProfitPercent)}</span>
                      <span>Plan: {setup.followPlanRate.toFixed(1)}%</span>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>
        </div>
      </section>
    </AppShell>
  );
}
