type SetupCardProps = {
  setup: {
    id: string;
    name: string;
    description?: string | null;
    tradeCount?: number;
    winRate?: number;
    avgRR?: number;
    netProfitPercent?: number;
    followPlanRate?: number;
    isFallback?: boolean;
  };
};

const formatPercent = (value: number) => `${value.toFixed(1)}%`;

export function SetupCard({ setup }: SetupCardProps) {
  const tradeCount = setup.tradeCount ?? 0;
  const winRate = setup.winRate ?? 0;
  const avgRR = setup.avgRR ?? 0;
  const netProfitPercent = setup.netProfitPercent ?? 0;
  const followPlanRate = setup.followPlanRate ?? 0;
  const isFallback = setup.isFallback ?? false;
  const previewLabel = setup.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');

  return (
    <article
      className={`rounded-2xl border bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow ${
        isFallback ? 'border-slate-200 opacity-80' : 'border-slate-300'
      }`}
    >
      <div
        className={`flex h-24 items-end justify-between rounded-xl p-3 ${
          isFallback
            ? 'bg-gradient-to-br from-slate-100 via-slate-100 to-slate-200 text-slate-500'
            : 'bg-gradient-to-br from-cyan-100 via-sky-100 to-indigo-100 text-slate-700'
        }`}
      >
        <span className="text-xs font-semibold uppercase tracking-[0.22em]">Preview</span>
        <span className="text-lg font-semibold tracking-tight">{previewLabel || 'S'}</span>
      </div>
      <h3 className="mt-4 text-lg font-semibold tracking-tight text-slate-950">{setup.name}</h3>
      {setup.description ? <p className="mt-1 text-sm text-slate-600">{setup.description}</p> : null}
      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Trades</p>
          <p className="mt-1 text-base font-semibold text-slate-900">{tradeCount}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Win rate</p>
          <p className="mt-1 text-base font-semibold text-slate-900">{formatPercent(winRate)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Avg RR</p>
          <p className="mt-1 text-base font-semibold text-slate-900">{avgRR.toFixed(2)}R</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Net %</p>
          <p className="mt-1 text-base font-semibold text-slate-900">
            {netProfitPercent >= 0 ? '+' : ''}
            {formatPercent(netProfitPercent)}
          </p>
        </div>
      </div>
      <p className="mt-3 text-xs font-medium uppercase tracking-[0.18em] text-slate-500">
        Follow-plan {formatPercent(followPlanRate)}
      </p>
    </article>
  );
}
