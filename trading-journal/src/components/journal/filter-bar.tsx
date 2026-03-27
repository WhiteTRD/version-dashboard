'use client';

import { useState } from 'react';

import { saveTrade } from '@/app/actions/save-trade';
import { TradeFormDialog } from '@/components/journal/trade-form-dialog';

const filters = ['Date range', 'Pair', 'Setup', 'Position', 'Mistake', 'Follow plan', 'Win/Loss'];

export function FilterBar() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  return (
    <>
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-100"
            >
              {filter}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setIsDialogOpen(true)}
            className="rounded-full bg-slate-950 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            + New Trade
          </button>
        </div>
      </div>

      <TradeFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onSubmit={saveTrade}
      />
    </>
  );
}
