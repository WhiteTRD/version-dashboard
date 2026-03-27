'use client';

import { useState } from 'react';
import { SetupCard } from '@/components/setups/setup-card';
import { SetupStatsTable } from '@/components/setups/setup-stats-table';

export type SetupGalleryItem = {
  id: string;
  name: string;
  description?: string | null;
  tradeCount?: number;
  winRate?: number;
  avgRR?: number;
  netProfitPercent?: number;
  followPlanRate?: number;
  isFallback?: boolean;
};

type SetupGalleryProps = {
  setups: SetupGalleryItem[];
};

export function SetupGallery({ setups }: SetupGalleryProps) {
  const [mode, setMode] = useState<'setups' | 'stats'>('setups');

  return (
    <section className="space-y-5">
      <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm" role="tablist" aria-label="Setups workspace mode">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'setups'}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${
            mode === 'setups' ? 'bg-slate-900 text-white' : 'text-slate-600'
          }`}
          onClick={() => setMode('setups')}
        >
          Setups
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'stats'}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${
            mode === 'stats' ? 'bg-slate-900 text-white' : 'text-slate-600'
          }`}
          onClick={() => setMode('stats')}
        >
          Stats
        </button>
      </div>

      {mode === 'setups' ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {setups.map((setup) => (
            <SetupCard key={setup.id} setup={setup} />
          ))}
          <article className="flex min-h-[300px] items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/60 p-6 text-slate-500">
            <div className="text-center">
              <p className="text-2xl font-semibold tracking-tight">+ New setup</p>
              <p className="mt-2 text-sm">Setup creation flow comes next.</p>
            </div>
          </article>
        </div>
      ) : (
        <SetupStatsTable setups={setups} />
      )}
    </section>
  );
}
