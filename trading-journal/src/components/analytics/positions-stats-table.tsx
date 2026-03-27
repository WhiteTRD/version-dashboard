import type { PositionStatsRow } from '@/lib/repositories/analytics-repository';

type PositionsStatsTableProps = {
  rows: PositionStatsRow[];
};

const formatPercent = (value: number) => `${value.toFixed(1)}%`;

export function PositionsStatsTable({ rows }: PositionsStatsTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-[860px] w-full divide-y divide-slate-200" aria-label="Position stats table">
          <thead className="bg-slate-50">
            <tr className="text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
              <th className="px-4 py-3">Position</th>
              <th className="px-4 py-3">Trades</th>
              <th className="px-4 py-3">Win rate</th>
              <th className="px-4 py-3">Avg RR</th>
              <th className="px-4 py-3">Net profit %</th>
              <th className="px-4 py-3">Follow-plan %</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => {
              return (
                <tr key={row.position} className="text-sm text-slate-700">
                  <td className="px-4 py-3 font-medium text-slate-900">{row.position}</td>
                  <td className="px-4 py-3">{row.trades}</td>
                  <td className="px-4 py-3">{formatPercent(row.winRate)}</td>
                  <td className="px-4 py-3">{row.avgRR.toFixed(2)}R</td>
                  <td className="px-4 py-3">
                    {row.netProfitPercent >= 0 ? '+' : ''}
                    {formatPercent(row.netProfitPercent)}
                  </td>
                  <td className="px-4 py-3">{formatPercent(row.followPlanRate)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
