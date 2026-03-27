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
    <div className="grid gap-3 md:grid-cols-5">
      {statItems.map((item) => (
        <article key={item.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">{item.label}</p>
          <div className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">
            {formatStatValue(item.label, stats[item.key])}
          </div>
        </article>
      ))}
    </div>
  );
}
