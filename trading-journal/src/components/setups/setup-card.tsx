type SetupCardItem = {
  name: string;
  description?: string | null;
  coverImage?: string | null;
  tradeCount?: number;
  netProfitPercent?: number;
};

type SetupCardProps = {
  setup: SetupCardItem | null;
};

const formatNetProfit = (value: number) => `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;

export function SetupCard({ setup }: SetupCardProps) {
  if (!setup) {
    return (
      <article className="rounded-2xl border border-dashed border-white/10 bg-white/[0.03] p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Selected setup</p>
        <p className="mt-3 text-lg font-semibold tracking-tight text-slate-100">New setup draft</p>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Draft a new playbook entry and save it to the registry. Derived metrics will populate after trades are linked.
        </p>
      </article>
    );
  }

  const previewLabel = setup.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');

  return (
    <article className="rounded-2xl border border-white/10 bg-[rgba(15,21,32,0.92)] p-4">
      <div className="flex items-start gap-4">
        <div
          className={`flex h-20 w-20 shrink-0 items-end justify-between rounded-2xl border border-white/10 p-3 text-slate-100 ${
            setup.coverImage ? 'bg-cover bg-center' : 'bg-[linear-gradient(160deg,rgba(143,255,208,0.16),rgba(64,153,255,0.05))]'
          }`}
          style={setup.coverImage ? { backgroundImage: `url(${setup.coverImage})` } : undefined}
        >
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-300">Deck</span>
          <span className="text-base font-semibold tracking-tight">{previewLabel || 'S'}</span>
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Selected setup</p>
          <h3 className="text-lg font-semibold tracking-tight text-slate-50">{setup.name}</h3>
          <p className="text-sm leading-6 text-slate-400">
            {setup.description?.trim() ? setup.description : 'Description pending. Use the editor fields below to document the setup.'}
          </p>
          <div className="flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1">{setup.tradeCount ?? 0} trades</span>
            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1">
              Net {formatNetProfit(setup.netProfitPercent ?? 0)}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
