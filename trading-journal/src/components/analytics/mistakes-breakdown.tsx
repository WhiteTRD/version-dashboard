import type { MistakeBreakdownRow } from '@/lib/repositories/analytics-repository';

type MistakesBreakdownProps = {
  rows: MistakeBreakdownRow[];
};

export function MistakesBreakdown({ rows }: MistakesBreakdownProps) {
  const maxCount = Math.max(...rows.map((row) => row.count), 1);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Mistakes breakdown</h2>
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">No recorded mistakes yet.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {rows.map((row) => (
            <li key={row.name} className="space-y-2">
              <div className="flex items-center justify-between text-sm text-slate-700">
                <span className="font-medium text-slate-900">{row.name}</span>
                <span>
                  {row.count} trades · {row.tradeRate.toFixed(1)}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-100">
                <div className="h-2 rounded-full bg-slate-700" style={{ width: `${(row.count / maxCount) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
