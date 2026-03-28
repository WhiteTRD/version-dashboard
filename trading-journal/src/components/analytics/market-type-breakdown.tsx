import type { MarketTypeBreakdownRow } from '@/lib/repositories/analytics-repository';

type MarketTypeBreakdownProps = {
  rows: MarketTypeBreakdownRow[];
};

const formatPercent = (value: number) => `${value.toFixed(1)}%`;

export function MarketTypeBreakdown({ rows }: MarketTypeBreakdownProps) {
  return (
    <section className="rounded-3xl border border-white/10 bg-[rgba(8,12,18,0.82)] p-5 shadow-[0_0_0_1px_rgba(143,255,208,0.04)_inset]">
      <div className="space-y-1">
        <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Market type breakdown</h2>
        <p className="text-sm leading-6 text-slate-400">FX and crypto edge split derived from the pair registry.</p>
      </div>

      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-slate-400">No market-type performance yet.</p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-2xl border border-white/10">
          <table className="min-w-full divide-y divide-white/10" aria-label="Market type breakdown table">
            <thead className="bg-white/5">
              <tr className="text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                <th className="px-4 py-3">Market</th>
                <th className="px-4 py-3">Trades</th>
                <th className="px-4 py-3">Win rate</th>
                <th className="px-4 py-3">Avg RR</th>
                <th className="px-4 py-3">Net profit %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {rows.map((row) => (
                <tr key={row.marketType} className="text-sm text-slate-300">
                  <td className="px-4 py-3 font-medium text-slate-50">{row.marketType}</td>
                  <td className="px-4 py-3">{row.trades}</td>
                  <td className="px-4 py-3">{formatPercent(row.winRate)}</td>
                  <td className="px-4 py-3">{row.avgRR.toFixed(2)}R</td>
                  <td className="px-4 py-3">
                    {row.netProfitPercent >= 0 ? '+' : ''}
                    {formatPercent(row.netProfitPercent)}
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
