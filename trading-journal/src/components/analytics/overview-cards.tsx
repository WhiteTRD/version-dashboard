import type { OverviewSummary } from '@/lib/repositories/analytics-repository';

type OverviewCardsProps = { overview: OverviewSummary; };

const statItems = [
  { label: 'Trades', key: 'totalTrades' as const },
  { label: 'Win rate', key: 'winRate' as const },
  { label: 'Avg RR', key: 'avgRR' as const },
  { label: 'Net profit %', key: 'netProfitPercent' as const },
  { label: 'Follow-plan %', key: 'followPlanRate' as const },
];

function formatValue(label: string, value: number) {
  if (label === 'Trades') return `${value}`;
  if (label === 'Avg RR') return `${value.toFixed(2)}R`;
  if (label === 'Net profit %') return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
  return `${value.toFixed(1)}%`;
}

function getColor(label: string, value: number): string {
  if (label === 'Net profit %') return value >= 0 ? 'text-win' : 'text-loss';
  if (label === 'Win rate') return value >= 50 ? 'text-win' : 'text-loss';
  return '';
}

export function OverviewCards({ overview }: OverviewCardsProps) {
  return (
    <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1px' }}>
      {statItems.map((item) => (
        <article key={item.label} className="stat-card">
          <p className="stat-label">{item.label}</p>
          <p className={`stat-value ${getColor(item.label, overview[item.key])}`}>
            {formatValue(item.label, overview[item.key])}
          </p>
        </article>
      ))}
    </section>
  );
}
