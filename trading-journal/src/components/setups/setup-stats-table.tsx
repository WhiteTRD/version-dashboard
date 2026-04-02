type SetupStatsTableProps = {
  setup: {
    tradeCount?: number;
    winRate?: number;
    avgRR?: number;
    netProfitPercent?: number;
    followPlanRate?: number;
  } | null;
};

const formatPercent = (value: number) => `${value.toFixed(1)}%`;

export function SetupStatsTable({ setup }: SetupStatsTableProps) {
  const tradeCount = setup?.tradeCount ?? 0;
  const winRate = setup?.winRate ?? 0;
  const avgRR = setup?.avgRR ?? 0;
  const netProfitPercent = setup?.netProfitPercent ?? 0;
  const followPlanRate = setup?.followPlanRate ?? 0;

  const rows = [
    { label: 'Trade count', value: String(tradeCount) },
    { label: 'Win rate', value: formatPercent(winRate) },
    { label: 'Avg RR', value: `${avgRR.toFixed(2)}R` },
    { label: 'Net profit %', value: `${netProfitPercent >= 0 ? '+' : ''}${formatPercent(netProfitPercent)}` },
    { label: 'Follow-plan %', value: formatPercent(followPlanRate) },
  ];

  return (
    <div className="overflow-hidden rounded-2xl border border-border/70 bg-background/70">
      <table className="min-w-full divide-y divide-border/70" aria-label="Selected setup stats">
        <thead className="bg-muted/40">
          <tr className="text-left text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
            <th className="px-4 py-3">Metric</th>
            <th className="px-4 py-3 text-right">Value</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/70">
          {rows.map((row) => (
            <tr key={row.label} className="text-sm text-foreground/90">
              <th className="px-4 py-3 font-medium text-muted-foreground">{row.label}</th>
              <td className="px-4 py-3 text-right font-semibold text-foreground">{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
