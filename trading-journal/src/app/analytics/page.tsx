import { EquityChart } from '@/components/analytics/equity-chart';
import { MarketTypeBreakdown } from '@/components/analytics/market-type-breakdown';
import { MistakesBreakdown } from '@/components/analytics/mistakes-breakdown';
import { OverviewCards } from '@/components/analytics/overview-cards';
import { PairPerformanceTable } from '@/components/analytics/pair-performance-table';
import { PositionsStatsTable } from '@/components/analytics/positions-stats-table';
import { AppShell } from '@/components/app-shell';
import { getAnalyticsViewData } from '@/lib/repositories/analytics-repository';

export const dynamic = 'force-dynamic';

export default async function AnalyticsRoutePage() {
  const analytics = await getAnalyticsViewData();
  const setupRows = analytics.setupPerformance.map((setup) => ({
    label: setup.name,
    trades: setup.tradeCount,
    winRate: setup.winRate,
    avgRR: setup.avgRR,
    netProfitPercent: setup.netProfitPercent,
    followPlanRate: setup.followPlanRate,
  }));

  return (
    <AppShell>
      <section className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500">Analytics</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-50">Performance board</h1>
            </div>
            <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-300 shadow-sm">
              Derived from live journal trades
            </div>
          </div>
          <p className="max-w-2xl text-sm leading-6 text-slate-400">
            Terminal board for pair, setup, direction, market-type, and execution-quality breakdowns.
          </p>
        </div>

        <OverviewCards overview={analytics.overview} />

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.9fr)]">
          <div>
            <EquityChart points={analytics.equitySeries} />
          </div>
          <MarketTypeBreakdown rows={analytics.marketTypePerformance} />
        </div>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(320px,0.75fr)]">
          <PairPerformanceTable
            title="Pair performance"
            description="Instrument-by-instrument edge ranked from the live blotter ledger."
            ariaLabel="Pair performance table"
            labelColumn="Pair"
            rows={analytics.pairPerformance.map((row) => ({
              label: row.pair,
              marketType: row.marketType,
              trades: row.trades,
              winRate: row.winRate,
              avgRR: row.avgRR,
              netProfitPercent: row.netProfitPercent,
              followPlanRate: row.followPlanRate,
            }))}
            emptyMessage="No pair performance yet."
            showMarketType
          />
          <MistakesBreakdown rows={analytics.mistakes} />
        </div>

        <div className="grid gap-4 xl:grid-cols-2">
          <PairPerformanceTable
            title="Setup performance"
            description="Playbook-level performance derived from linked journal trades."
            ariaLabel="Setup performance table"
            labelColumn="Setup"
            rows={setupRows}
            emptyMessage="No setup performance yet."
          />
          <PositionsStatsTable rows={analytics.positions} />
        </div>
      </section>
    </AppShell>
  );
}
