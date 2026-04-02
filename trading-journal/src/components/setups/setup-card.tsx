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
      <article className="rounded-2xl border border-dashed border-border/70 bg-muted/20 p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">Selected setup</p>
        <p className="mt-3 text-lg font-semibold tracking-tight text-foreground">New setup draft</p>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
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
    <article className="rounded-2xl border border-border/70 bg-background/70 p-4">
      <div className="flex items-start gap-4">
        <div
          className={`flex h-20 w-20 shrink-0 items-end justify-between rounded-2xl border border-border/70 p-3 text-foreground ${
            setup.coverImage ? 'bg-cover bg-center' : 'bg-[linear-gradient(160deg,hsl(var(--primary)/0.24),hsl(var(--background)))]'
          }`}
          style={setup.coverImage ? { backgroundImage: `url(${setup.coverImage})` } : undefined}
        >
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Deck</span>
          <span className="text-base font-semibold tracking-tight">{previewLabel || 'S'}</span>
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">Selected setup</p>
          <h3 className="text-lg font-semibold tracking-tight text-foreground">{setup.name}</h3>
          <p className="text-sm leading-6 text-muted-foreground">
            {setup.description?.trim() ? setup.description : 'Description pending. Use the editor fields below to document the setup.'}
          </p>
          <div className="flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            <span className="rounded-full border border-border/70 bg-muted/60 px-2.5 py-1">{setup.tradeCount ?? 0} trades</span>
            <span className="rounded-full border border-border/70 bg-muted/60 px-2.5 py-1">
              Net {formatNetProfit(setup.netProfitPercent ?? 0)}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
