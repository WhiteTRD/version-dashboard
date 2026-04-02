export type PerformanceTableRow = {
  label: string;
  marketType?: string | null;
  trades: number;
  winRate: number;
  avgRR: number;
  netProfitPercent: number;
  followPlanRate: number;
};

type PairPerformanceTableProps = {
  title: string;
  description: string;
  ariaLabel: string;
  labelColumn: string;
  rows: PerformanceTableRow[];
  emptyMessage: string;
  showMarketType?: boolean;
};

const formatPercent = (value: number) => `${value.toFixed(1)}%`;

export function PairPerformanceTable({ title, description, ariaLabel, labelColumn, rows, emptyMessage, showMarketType = false }: PairPerformanceTableProps) {
  return (
    <section className="panel">
      <p className="text-meta">{title}</p>
      <p style={{ marginTop: '4px', fontSize: '13px', color: 'var(--text-muted)' }}>{description}</p>

      {rows.length === 0 ? (
        <p style={{ marginTop: '12px', fontSize: '13px', color: 'var(--text-muted)' }}>{emptyMessage}</p>
      ) : (
        <div className="table-wrap" style={{ marginTop: '12px' }}>
          <table aria-label={ariaLabel} style={{ minWidth: '760px' }}>
            <thead>
              <tr>
                <th>{labelColumn}</th>
                {showMarketType ? <th>Market</th> : null}
                <th>Trades</th>
                <th>Win rate</th>
                <th>Avg RR</th>
                <th>Net profit %</th>
                <th>Follow-plan %</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={`${labelColumn}-${row.label}`}>
                  <td style={{ fontWeight: 600 }}>{row.label}</td>
                  {showMarketType ? (
                    <td><span className="badge">{row.marketType ?? 'Unmapped'}</span></td>
                  ) : null}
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
      )}
    </section>
  );
}
