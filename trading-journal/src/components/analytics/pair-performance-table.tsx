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

export function PairPerformanceTable({
  title,
  description,
  ariaLabel,
  labelColumn,
  rows,
  emptyMessage,
  showMarketType = false,
}: PairPerformanceTableProps) {
  return (
    <section className="rounded-3xl border border-white/10 bg-[rgba(8,12,18,0.82)] p-5 shadow-[0_0_0_1px_rgba(143,255,208,0.04)_inset]">
      <div className="space-y-1">
        <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">{title}</h2>
        <p className="text-sm leading-6 text-slate-400">{description}</p>
      </div>

      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-slate-400">{emptyMessage}</p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-2xl border border-white/10">
          <table className="min-w-[860px] w-full divide-y divide-white/10" aria-label={ariaLabel}>
            <thead className="bg-white/5">
              <tr className="text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                <th className="px-4 py-3">{labelColumn}</th>
                {showMarketType ? <th className="px-4 py-3">Market</th> : null}
                <th className="px-4 py-3">Trades</th>
                <th className="px-4 py-3">Win rate</th>
                <th className="px-4 py-3">Avg RR</th>
                <th className="px-4 py-3">Net profit %</th>
                <th className="px-4 py-3">Follow-plan %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {rows.map((row) => (
                <tr key={`${labelColumn}-${row.label}`} className="text-sm text-slate-300">
                  <td className="px-4 py-3 font-medium text-slate-50">{row.label}</td>
                  {showMarketType ? (
                    <td className="px-4 py-3">
                      <span className="inline-flex rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-200">
                        {row.marketType ?? 'Unmapped'}
                      </span>
                    </td>
                  ) : null}
                  <td className="px-4 py-3">{row.trades}</td>
                  <td className="px-4 py-3">{formatPercent(row.winRate)}</td>
                  <td className="px-4 py-3">{row.avgRR.toFixed(2)}R</td>
                  <td className="px-4 py-3">
                    {row.netProfitPercent >= 0 ? '+' : ''}
                    {formatPercent(row.netProfitPercent)}
                  </td>
                  <td className="px-4 py-3">{formatPercent(row.followPlanRate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
