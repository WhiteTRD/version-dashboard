'use client';

import { useState } from 'react';

import { saveTrade } from '@/app/actions/save-trade';
import { TradeFormDialog } from '@/components/journal/trade-form-dialog';

const filters = ['Date range', 'Pair', 'Setup', 'Position', 'Mistake', 'Follow plan', 'Win/Loss'];

export function FilterBar() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  return (
    <>
      <section
        aria-label="Command bar"
        className="sticky top-4 z-20 rounded-2xl border border-emerald-400/10 bg-[rgba(8,12,18,0.92)] p-3 shadow-[0_0_0_1px_rgba(143,255,208,0.04)_inset] backdrop-blur-sm"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center rounded-full border border-emerald-400/20 bg-emerald-400/8 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-200/80">
            Command bar
          </span>
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              className="rounded-full border border-slate-700/80 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-emerald-300/40 hover:bg-slate-800 hover:text-slate-50"
            >
              {filter}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setIsDialogOpen(true)}
            className="rounded-full border border-emerald-300/30 bg-emerald-300/12 px-3 py-1.5 text-xs font-semibold text-emerald-100 transition hover:bg-emerald-300/18 hover:text-white"
          >
            + New Trade
          </button>
        </div>
      </section>

      <TradeFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onSubmit={saveTrade}
      />
    </>
  );
}
