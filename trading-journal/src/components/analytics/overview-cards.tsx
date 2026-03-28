import type { OverviewSummary } from '@/lib/repositories/analytics-repository';

type OverviewCardsProps = {
  overview: OverviewSummary;
};

const statItems = [
  { label: 'Trades', key: 'totalTrades' as const },
  { label: 'Win rate', key: 'winRate' as const },
  { label: 'Avg RR', key: 'avgRR' as const },
  { label: 'Net profit %', key: 'netProfitPercent' as const },
  { label: 'Follow-plan %', key: 'followPlanRate' as const },
];

function formatValue(label: string, value: number) {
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

export function OverviewCards({ overview }: OverviewCardsProps) {
  return (
    <section className="grid gap-3 md:grid-cols-5" aria-label="Analytics overview cards">
      {statItems.map((item) => (
        <article
          key={item.label}
          className="rounded-3xl border border-white/10 bg-[rgba(8,12,18,0.82)] p-4 shadow-[0_0_0_1px_rgba(143,255,208,0.04)_inset]"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">{item.label}</p>
          <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-50">
            {formatValue(item.label, overview[item.key])}
          </p>
        </article>
      ))}
    </section>
  );
}
