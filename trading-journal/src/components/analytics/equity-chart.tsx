import type { EquityPoint } from '@/lib/repositories/analytics-repository';

type EquityChartProps = { points: EquityPoint[]; };

const width = 720;
const height = 240;
const padding = 24;
const chartWidth = width - padding * 2;
const chartHeight = height - padding * 2;

const formatSignedPercent = (value: number) => `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;

export function EquityChart({ points }: EquityChartProps) {
  if (points.length === 0) {
    return (
      <section className="panel">
        <p className="text-meta">Equity curve</p>
        <p style={{ marginTop: '12px', fontSize: '13px', color: 'var(--text-muted)' }}>
          Add trades to visualize cumulative performance.
        </p>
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
    <section className="panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <p className="text-meta">Equity curve</p>
          <p style={{ marginTop: '4px', fontSize: '12px', color: 'var(--text-muted)' }}>Cumulative net performance.</p>
        </div>
        <p className={latest.equity >= 0 ? 'text-win' : 'text-loss'} style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 700 }}>
          {formatSignedPercent(latest.equity)}
        </p>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Equity curve chart" style={{ width: '100%', height: '200px', marginTop: '16px' }}>
        <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="var(--border-muted)" strokeWidth={1} />
        <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="var(--border-muted)" strokeWidth={1} />
        <polyline fill="none" stroke="var(--text)" strokeWidth={2} points={polyline} />
      </svg>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
        <span className="text-meta">{points[0].label}</span>
        <span className="text-meta">{latest.label}</span>
      </div>
    </section>
  );
}
