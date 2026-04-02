'use client';

import type { JournalTrade } from '@/components/journal/journal-page';

type TradeInspectorProps = {
  trade: JournalTrade | null;
  artifactBlockCount: number;
  onOpenReview?: (tradeId: number) => void;
};

function formatTradeDateTime(dateTimeIso: string) {
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }).format(new Date(dateTimeIso));
}

export function TradeInspector({ trade, artifactBlockCount, onOpenReview }: TradeInspectorProps) {
  if (!trade) {
    return (
      <section aria-label="Trade inspector" className="panel" style={{ minHeight: '400px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          <p className="text-meta">Inspector</p>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 700, marginTop: '12px' }}>Select a trade</h2>
          <p style={{ marginTop: '8px', fontSize: '14px', color: 'var(--text-muted)', maxWidth: '280px' }}>
            Click a row to inspect trade details. Open review explicitly when you want to edit artifacts.
          </p>
        </div>
        <div style={{ marginTop: '24px', padding: '16px', border: '1px dashed var(--border-muted)', color: 'var(--text-meta)', fontSize: '13px' }}>
          Inspector placeholder
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Trade inspector" className="panel" style={{ minHeight: '400px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
        <div>
          <p className="text-meta">Inspector</p>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 700, marginTop: '8px' }}>Trade #{trade.id}</h2>
          <p style={{ marginTop: '4px', fontSize: '13px', color: 'var(--text-muted)' }}>{formatTradeDateTime(trade.dateTimeIso)}</p>
        </div>
        <button type="button" onClick={() => onOpenReview?.(trade.id)} className="btn btn--accent btn--sm">Open review</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1px', marginTop: '20px' }}>
        <div className="stat-card">
          <p className="stat-label">Pair</p>
          <p className="stat-value" style={{ fontSize: '16px' }}>{trade.pair}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Setup</p>
          <p className="stat-value" style={{ fontSize: '16px' }}>{trade.setup}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Position</p>
          <p className="stat-value" style={{ fontSize: '16px' }}>
            <span className={trade.position === 'LONG' ? 'text-win' : 'text-loss'}>{trade.position}</span>
          </p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Artifact blocks</p>
          <p className="stat-value" style={{ fontSize: '16px' }}>{artifactBlockCount}</p>
        </div>
      </div>

      <div className="stat-card" style={{ marginTop: '1px' }}>
        <p className="stat-label">Execution snapshot</p>
        <p style={{ marginTop: '8px', fontSize: '13px' }}>
          {trade.followPlan ? 'Followed plan' : 'Plan deviation'} ·{' '}
          <span className={trade.isWin ? 'text-win' : 'text-loss'}>{trade.isWin ? 'Win' : 'Loss'}</span> ·{' '}
          <span className={trade.profitPercent >= 0 ? 'text-win' : 'text-loss'}>
            {trade.profitPercent > 0 ? '+' : ''}{trade.profitPercent}%
          </span>{' '}
          · RR {trade.rrRatio}
        </p>
        <p style={{ marginTop: '6px', fontSize: '13px', color: 'var(--text-muted)' }}>
          {trade.mistakes.length > 0 ? (
            trade.mistakes.map((m) => <span key={m} className="badge badge--yellow" style={{ marginRight: '4px' }}>{m}</span>)
          ) : 'No mistakes logged.'}
        </p>
      </div>
    </section>
  );
}
