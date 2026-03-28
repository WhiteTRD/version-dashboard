'use client';

import type { JournalTrade } from '@/components/journal/journal-page';

type TradeInspectorProps = {
  trade: JournalTrade | null;
  artifactBlockCount: number;
  onOpenReview?: (tradeId: number) => void;
};

function formatTradeDateTime(dateTimeIso: string) {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'UTC',
  }).format(new Date(dateTimeIso));
}

export function TradeInspector({ trade, artifactBlockCount, onOpenReview }: TradeInspectorProps) {
  if (!trade) {
    return (
      <section
        aria-label="Trade inspector"
        className="flex min-h-[420px] flex-col justify-between rounded-3xl border border-emerald-400/10 bg-[rgba(8,12,18,0.72)] p-5 shadow-[0_0_0_1px_rgba(143,255,208,0.04)_inset]"
      >
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Inspector</p>
          <h2 className="text-lg font-semibold tracking-tight text-slate-50">Select a trade to inspect</h2>
          <p className="max-w-sm text-sm leading-6 text-slate-400">
            Row selection now drives this panel. Open review explicitly when you want to edit artifacts.
          </p>
        </div>
        <div className="mt-8 rounded-2xl border border-dashed border-slate-700/80 bg-slate-950/55 p-4 text-sm text-slate-400">
          Inspector placeholder
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Trade inspector"
      className="flex min-h-[420px] flex-col rounded-3xl border border-emerald-400/10 bg-[rgba(8,12,18,0.72)] p-5 shadow-[0_0_0_1px_rgba(143,255,208,0.04)_inset]"
    >
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Inspector</p>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-slate-50">Trade {trade.id}</h2>
            <p className="mt-1 text-sm text-slate-400">{formatTradeDateTime(trade.dateTimeIso)}</p>
          </div>
          <button
            type="button"
            onClick={() => onOpenReview?.(trade.id)}
            aria-label={`Open review for trade ${trade.id}`}
            className="rounded-full border border-emerald-300/30 bg-emerald-300/12 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-100 transition hover:bg-emerald-300/18 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200/70"
          >
            Open review
          </button>
        </div>
      </div>

      <dl className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-800/80 bg-slate-950/55 p-4">
          <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Pair</dt>
          <dd className="mt-2 text-base font-semibold text-slate-50">{trade.pair}</dd>
        </div>
        <div className="rounded-2xl border border-slate-800/80 bg-slate-950/55 p-4">
          <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Setup</dt>
          <dd className="mt-2 text-base font-semibold text-slate-50">{trade.setup}</dd>
        </div>
        <div className="rounded-2xl border border-slate-800/80 bg-slate-950/55 p-4">
          <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Position</dt>
          <dd className="mt-2 text-base font-semibold text-slate-50">{trade.position}</dd>
        </div>
        <div className="rounded-2xl border border-slate-800/80 bg-slate-950/55 p-4">
          <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Artifact blocks</dt>
          <dd className="mt-2 text-base font-semibold text-slate-50">{artifactBlockCount}</dd>
        </div>
      </dl>

      <div className="mt-6 rounded-2xl border border-slate-800/80 bg-slate-950/55 p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Execution snapshot</p>
        <p className="mt-3 text-sm text-slate-300">
          {trade.followPlan ? 'Followed plan' : 'Plan deviation'} · {trade.isWin ? 'Win' : 'Loss'} ·{' '}
          {trade.profitPercent > 0 ? '+' : ''}
          {trade.profitPercent}% · RR {trade.rrRatio}
        </p>
        <p className="mt-3 text-sm text-slate-400">
          {trade.mistakes.length > 0 ? trade.mistakes.join(', ') : 'No mistakes logged for this trade.'}
        </p>
      </div>
    </section>
  );
}
