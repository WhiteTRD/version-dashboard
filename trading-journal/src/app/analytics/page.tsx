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
      <header className="page-header">
        <div className="text-meta" style={{ marginBottom: '12px' }}>Analytics / Performance board</div>
        <h1 className="font-display">Analytics</h1>
        <p>Terminal board for pair, setup, direction, market-type, and execution-quality breakdowns.</p>
      </header>

      <OverviewCards overview={analytics.overview} />

      <div style={{ display: 'grid', gap: '1px', marginTop: '1px', gridTemplateColumns: 'minmax(0, 1.35fr) minmax(320px, 0.9fr)' }}>
        <EquityChart points={analytics.equitySeries} />
        <MarketTypeBreakdown rows={analytics.marketTypePerformance} />
      </div>

      <div style={{ display: 'grid', gap: '1px', marginTop: '1px', gridTemplateColumns: 'minmax(0, 1.25fr) minmax(320px, 0.75fr)' }}>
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

      <div style={{ display: 'grid', gap: '1px', marginTop: '1px', gridTemplateColumns: '1fr 1fr' }}>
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
    </AppShell>
  );
}
