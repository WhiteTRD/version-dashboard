import type { PositionStatsRow } from '@/lib/repositories/analytics-repository';

export type PositionsStatsTableRow = Pick<PositionStatsRow, 'position'> & Partial<Omit<PositionStatsRow, 'position'>>;

type PositionsStatsTableProps = {
  rows: PositionsStatsTableRow[];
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
              const trades = row.trades ?? 0;
              const winRate = row.winRate ?? 0;
              const avgRR = row.avgRR ?? 0;
              const netProfitPercent = row.netProfitPercent ?? 0;
              const followPlanRate = row.followPlanRate ?? 0;

              return (
                <tr key={row.position} className="text-sm text-slate-700">
                  <td className="px-4 py-3 font-medium text-slate-900">{row.position}</td>
                  <td className="px-4 py-3">{trades}</td>
                  <td className="px-4 py-3">{formatPercent(winRate)}</td>
                  <td className="px-4 py-3">{avgRR.toFixed(2)}R</td>
                  <td className="px-4 py-3">
                    {netProfitPercent >= 0 ? '+' : ''}
                    {formatPercent(netProfitPercent)}
                  </td>
                  <td className="px-4 py-3">{formatPercent(followPlanRate)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
