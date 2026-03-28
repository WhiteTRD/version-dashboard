import type { EquityPoint } from '@/lib/repositories/analytics-repository';

type EquityChartProps = {
  points: EquityPoint[];
};

const width = 720;
const height = 240;
const padding = 24;
const chartWidth = width - padding * 2;
const chartHeight = height - padding * 2;

const formatSignedPercent = (value: number) => `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;

export function EquityChart({ points }: EquityChartProps) {
  if (points.length === 0) {
    return (
      <section className="rounded-3xl border border-white/10 bg-[rgba(8,12,18,0.82)] p-5 shadow-[0_0_0_1px_rgba(143,255,208,0.04)_inset]">
        <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Equity curve</h2>
        <p className="mt-4 text-sm text-slate-400">Add trades to visualize cumulative performance.</p>
      </section>
    );
  }

  const values = points.map((point) => point.equity);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const polyline = points
    .map((point, index) => {
      const x = padding + (points.length === 1 ? chartWidth / 2 : (index / (points.length - 1)) * chartWidth);
      const y = padding + ((max - point.equity) / range) * chartHeight;
      return `${x},${y}`;
    })
    .join(' ');

  const latest = points[points.length - 1];

  return (
    <section className="space-y-4 rounded-3xl border border-white/10 bg-[rgba(8,12,18,0.82)] p-5 shadow-[0_0_0_1px_rgba(143,255,208,0.04)_inset]">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Equity curve</h2>
          <p className="mt-1 text-xs text-slate-400">Cumulative net performance from the journal ledger.</p>
        </div>
        <p className={`text-sm font-semibold ${latest.equity >= 0 ? 'text-emerald-200' : 'text-rose-200'}`}>
          {formatSignedPercent(latest.equity)}
        </p>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Equity curve chart" className="h-56 w-full">
        <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="rgba(255,255,255,0.16)" strokeWidth={1} />
        <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="rgba(255,255,255,0.16)" strokeWidth={1} />
        <polyline fill="none" stroke="rgba(143,255,208,0.92)" strokeWidth={3} points={polyline} />
      </svg>

      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>{points[0].label}</span>
        <span>{latest.label}</span>
      </div>
    </section>
  );
}
