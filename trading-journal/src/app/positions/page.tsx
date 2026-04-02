import { PositionsStatsTable } from '@/components/analytics/positions-stats-table';
import { AppShell } from '@/components/app-shell';
import { getPositionsViewData } from '@/lib/repositories/analytics-repository';

export const dynamic = 'force-dynamic';

export default async function PositionsRoutePage() {
  const positions = await getPositionsViewData();

  return (
    <AppShell>
      <header className="page-header">
        <div className="text-meta" style={{ marginBottom: '12px' }}>Positions / Direction</div>
        <h1 className="font-display">Positions</h1>
        <p>Dedicated view for directional edge, discipline, and long-versus-short distribution from the live ledger.</p>
      </header>

      <PositionsStatsTable
        rows={positions.rows}
        title="Direction breakdown"
        description="Long and short execution quality with win rate, RR, and net-profit context."
        ariaLabel="Direction stats table"
      />
    </AppShell>
  );
}
