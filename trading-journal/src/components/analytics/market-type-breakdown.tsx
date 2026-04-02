import type { MarketTypeBreakdownRow } from '@/lib/repositories/analytics-repository';

type MarketTypeBreakdownProps = {
  rows: MarketTypeBreakdownRow[];
  ariaLabel?: string;
};

const formatPercent = (value: number) => `${value.toFixed(1)}%`;

export function MarketTypeBreakdown({ rows, ariaLabel = 'Market type breakdown table' }: MarketTypeBreakdownProps) {
  return (
    <section className="panel">
      <p className="text-meta">Market type breakdown</p>
      <p style={{ marginTop: '4px', fontSize: '13px', color: 'var(--text-muted)' }}>FX and crypto edge split.</p>

      {rows.length === 0 ? (
        <p style={{ marginTop: '12px', fontSize: '13px', color: 'var(--text-muted)' }}>No market-type performance yet.</p>
      ) : (
        <div className="table-wrap" style={{ marginTop: '12px' }}>
          <table aria-label={ariaLabel}>
            <thead>
              <tr>
                <th>Market</th>
                <th>Trades</th>
                <th>Win rate</th>
                <th>Avg RR</th>
                <th>Net profit %</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.marketType}>
                  <td style={{ fontWeight: 600 }}>{row.marketType}</td>
                  <td>{row.trades}</td>
                  <td>{formatPercent(row.winRate)}</td>
                  <td>{row.avgRR.toFixed(2)}R</td>
                  <td className={row.netProfitPercent >= 0 ? 'text-win' : 'text-loss'}>
                    {row.netProfitPercent >= 0 ? '+' : ''}{formatPercent(row.netProfitPercent)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
