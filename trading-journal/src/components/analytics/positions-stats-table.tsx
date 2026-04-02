import type { PositionStatsRow } from '@/lib/repositories/analytics-repository';

type PositionsStatsTableProps = {
  rows: PositionStatsRow[];
  title?: string;
  description?: string;
  ariaLabel?: string;
};

const formatPercent = (value: number) => `${value.toFixed(1)}%`;

export function PositionsStatsTable({ rows, title = 'Direction breakdown', description = 'Long and short execution split.', ariaLabel = 'Direction stats table' }: PositionsStatsTableProps) {
  return (
    <section className="panel">
      <p className="text-meta">{title}</p>
      <p style={{ marginTop: '4px', fontSize: '13px', color: 'var(--text-muted)' }}>{description}</p>

      <div className="table-wrap" style={{ marginTop: '12px' }}>
        <table aria-label={ariaLabel} style={{ minWidth: '700px' }}>
          <thead>
            <tr>
              <th>Direction</th>
              <th>Trades</th>
              <th>Win rate</th>
              <th>Avg RR</th>
              <th>Net profit %</th>
              <th>Follow-plan %</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.position}>
                <td style={{ fontWeight: 600 }}>{row.position}</td>
                <td>{row.trades}</td>
                <td>{formatPercent(row.winRate)}</td>
                <td>{row.avgRR.toFixed(2)}R</td>
                <td className={row.netProfitPercent >= 0 ? 'text-win' : 'text-loss'}>
                  {row.netProfitPercent >= 0 ? '+' : ''}{formatPercent(row.netProfitPercent)}
                </td>
                <td>{formatPercent(row.followPlanRate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
