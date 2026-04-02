import type { MistakeBreakdownRow } from '@/lib/repositories/analytics-repository';

type MistakesBreakdownProps = { rows: MistakeBreakdownRow[]; };

export function MistakesBreakdown({ rows }: MistakesBreakdownProps) {
  const maxCount = Math.max(...rows.map((row) => row.count), 1);

  return (
    <section className="panel">
      <p className="text-meta">Mistakes breakdown</p>
      {rows.length === 0 ? (
        <p style={{ marginTop: '12px', fontSize: '13px', color: 'var(--text-muted)' }}>No recorded mistakes yet.</p>
      ) : (
        <ul style={{ marginTop: '12px', listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {rows.map((row) => (
            <li key={row.name}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                <span style={{ fontWeight: 600 }}>{row.name}</span>
                <span style={{ color: 'var(--text-muted)' }}>{row.count} trades · {row.tradeRate.toFixed(1)}%</span>
              </div>
              <div style={{ height: '6px', marginTop: '6px', background: 'var(--bg-input)' }}>
                <div style={{ height: '100%', background: 'var(--accent-yellow)', width: `${(row.count / maxCount) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
