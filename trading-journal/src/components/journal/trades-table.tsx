import type { JournalTrade } from '@/components/journal/journal-page';

type TradesTableProps = {
  trades: JournalTrade[];
};

const columns = ['Trade', 'Date & Time', 'Pair', 'Setup', 'Position', 'Risk, %', 'RR ratio', 'Follow plan', 'Win', 'Profit, %', 'Mistakes'];

export function TradesTable({ trades }: TradesTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-[1100px] w-full border-collapse text-left">
          <thead className="border-b border-slate-200 bg-slate-50/80">
            <tr>
              {columns.map((column) => (
                <th
                  key={column}
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {trades.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-sm text-slate-500">
                  No trades yet.
                </td>
              </tr>
            ) : (
              trades.map((trade) => (
                <tr key={trade.id} className="border-b border-slate-100 transition hover:bg-slate-50">
                  <td className="px-4 py-4 text-sm font-medium text-slate-950">{trade.id}</td>
                  <td className="px-4 py-4 text-sm text-slate-600">{trade.dateTime}</td>
                  <td className="px-4 py-4 text-sm text-slate-600">{trade.pair}</td>
                  <td className="px-4 py-4 text-sm text-slate-600">{trade.setup}</td>
                  <td className="px-4 py-4 text-sm text-slate-600">{trade.position}</td>
                  <td className="px-4 py-4 text-sm text-slate-600">{trade.riskPercent}%</td>
                  <td className="px-4 py-4 text-sm text-slate-600">{trade.rrRatio}</td>
                  <td className="px-4 py-4 text-sm text-slate-600">{trade.followPlan ? 'Yes' : 'No'}</td>
                  <td className="px-4 py-4 text-sm text-slate-600">{trade.isWin ? 'Yes' : 'No'}</td>
                  <td className="px-4 py-4 text-sm text-slate-600">{trade.profitPercent}%</td>
                  <td className="px-4 py-4 text-sm text-slate-600">
                    {trade.mistakes.length > 0 ? trade.mistakes.join(', ') : '—'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
