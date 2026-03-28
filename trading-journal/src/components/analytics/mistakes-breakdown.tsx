import type { MistakeBreakdownRow } from '@/lib/repositories/analytics-repository';

type MistakesBreakdownProps = {
  rows: MistakeBreakdownRow[];
};

export function MistakesBreakdown({ rows }: MistakesBreakdownProps) {
  const maxCount = Math.max(...rows.map((row) => row.count), 1);

  return (
    <section className="rounded-3xl border border-white/10 bg-[rgba(8,12,18,0.82)] p-5 shadow-[0_0_0_1px_rgba(143,255,208,0.04)_inset]">
      <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Mistakes breakdown</h2>
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-slate-400">No recorded mistakes yet.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {rows.map((row) => (
            <li key={row.name} className="space-y-2">
              <div className="flex items-center justify-between text-sm text-slate-300">
                <span className="font-medium text-slate-50">{row.name}</span>
                <span>
                  {row.count} trades · {row.tradeRate.toFixed(1)}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-white/10">
                <div
                  className="h-2 rounded-full bg-[rgba(255,214,10,0.82)]"
                  style={{ width: `${(row.count / maxCount) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
