import type { JournalStats } from '@/components/journal/journal-page';

type QuickStatsStripProps = {
  stats: JournalStats;
};

const statItems = [
  { label: 'Trades', key: 'trades' as const },
  { label: 'Win rate', key: 'winRate' as const },
  { label: 'Avg RR', key: 'avgRR' as const },
  { label: 'Net profit %', key: 'netProfit' as const },
  { label: 'Follow-plan %', key: 'followPlan' as const },
];

function formatStatValue(label: string, value: number) {
  if (label === 'Trades') {
    return `${value}`;
  }

  if (label === 'Avg RR') {
    return `${value.toFixed(2)}R`;
  }

  if (label === 'Net profit %') {
    return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
  }

  return `${value.toFixed(1)}%`;
}

export function QuickStatsStrip({ stats }: QuickStatsStripProps) {
  return (
    <section
      aria-label="Quick stats"
      className="grid gap-3 rounded-2xl border border-emerald-400/10 bg-[rgba(8,12,18,0.7)] p-3 shadow-[0_0_0_1px_rgba(143,255,208,0.04)_inset] sm:grid-cols-2 xl:grid-cols-5"
    >
      {statItems.map((item) => (
        <article key={item.label} className="rounded-xl border border-slate-700/70 bg-slate-950/65 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400">{item.label}</p>
          <div className="mt-2 text-2xl font-semibold tracking-tight text-slate-50">
            {formatStatValue(item.label, stats[item.key])}
          </div>
        </article>
      ))}
    </section>
  );
}
