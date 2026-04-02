'use client';

import { useState, type FormEvent } from 'react';

import type { ArtifactRouteState } from '@/lib/artifact-route';
import type { PairCatalogItem } from '@/lib/catalog-types';

type PairSubmission = {
  id?: number;
  symbol: string;
  marketType: 'FX' | 'CRYPTO';
};

type PairsWorkspaceProps = {
  pairs: PairCatalogItem[];
  onSubmit: (values: PairSubmission) => Promise<unknown> | unknown;
  artifactRoute?: ArtifactRouteState;
};

const emptyDraft: PairSubmission = {
  symbol: '',
  marketType: 'FX',
};

const sortPairs = (pairs: PairCatalogItem[]) =>
  [...pairs].sort((left, right) => left.symbol.localeCompare(right.symbol));

const toDraft = (pair: PairCatalogItem): PairSubmission => ({
  id: pair.pairId,
  symbol: pair.symbol,
  marketType: pair.marketType,
});

export function PairsWorkspace({ pairs, onSubmit }: PairsWorkspaceProps) {
  const [items, setItems] = useState(() => sortPairs(pairs));
  const [selectedPairId, setSelectedPairId] = useState<number | null>(null);
  const [symbol, setSymbol] = useState('');
  const [marketType, setMarketType] = useState<PairSubmission['marketType']>(emptyDraft.marketType);
  const [isSaving, setIsSaving] = useState(false);
  const selectedPair = selectedPairId === null ? null : items.find((pair) => pair.pairId === selectedPairId) ?? null;

  const applyDraft = (draft: PairSubmission) => {
    setSelectedPairId(draft.id ?? null);
    setSymbol(draft.symbol);
    setMarketType(draft.marketType);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);

    try {
      const submission = {
        id: selectedPairId ?? undefined,
        symbol,
        marketType,
      };
      const savedPair = await onSubmit(submission);

      if (
        savedPair &&
        typeof savedPair === 'object' &&
        'id' in savedPair &&
        typeof savedPair.id === 'number' &&
        'symbol' in savedPair &&
        typeof savedPair.symbol === 'string' &&
        'marketType' in savedPair &&
        (savedPair.marketType === 'FX' || savedPair.marketType === 'CRYPTO')
      ) {
        const nextPair: PairCatalogItem = {
          id: String(savedPair.id),
          pairId: savedPair.id,
          symbol: savedPair.symbol,
          marketType: savedPair.marketType,
        };

        setItems((current) => {
          const remaining = current.filter((pair) => pair.pairId !== nextPair.pairId);
          return sortPairs([...remaining, nextPair]);
        });
        applyDraft(toDraft(nextPair));
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="grid gap-4 xl:grid-cols-[minmax(300px,0.78fr)_minmax(0,1.22fr)]">
      <form
        className="rounded-3xl border border-white/10 bg-[rgba(8,12,18,0.82)] p-5 shadow-[0_0_0_1px_rgba(143,255,208,0.04)_inset]"
        onSubmit={handleSubmit}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500">Editor</p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-50">
              {selectedPair ? 'Update pair' : 'New pair'}
            </h2>
            <p className="text-sm leading-6 text-slate-400">
              Maintain the instrument registry used by the blotter without leaving the terminal workspace.
            </p>
          </div>
          <button
            type="button"
            className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-slate-300 transition hover:border-[rgba(143,255,208,0.3)] hover:text-slate-50"
            onClick={() => applyDraft(emptyDraft)}
          >
            New pair
          </button>
        </div>

        <div className="mt-6 space-y-4">
          <label className="block space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Symbol</span>
            <input
              aria-label="Symbol"
              type="text"
              value={symbol}
              onChange={(event) => setSymbol(event.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-[rgba(15,21,32,0.92)] px-4 py-3 text-sm uppercase tracking-[0.12em] text-slate-100 outline-none placeholder:text-slate-500"
              placeholder="BTCUSDT"
              spellCheck={false}
            />
          </label>

          <fieldset className="space-y-3">
            <legend className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Market type</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {(['FX', 'CRYPTO'] as const).map((value) => {
                const isActive = marketType === value;

                return (
                  <label
                    key={value}
                    className={`flex cursor-pointer items-center justify-between rounded-2xl border px-4 py-3 text-sm font-semibold uppercase tracking-[0.16em] transition ${
                      isActive
                        ? 'border-[rgba(143,255,208,0.36)] bg-[rgba(143,255,208,0.08)] text-slate-50'
                        : 'border-white/10 bg-white/5 text-slate-400'
                    }`}
                  >
                    <span>{value === 'FX' ? 'FX' : 'Crypto'}</span>
                    <input
                      type="radio"
                      aria-label={value === 'FX' ? 'FX' : 'Crypto'}
                      name="marketType"
                      value={value}
                      checked={isActive}
                      onChange={() => setMarketType(value)}
                    />
                  </label>
                );
              })}
            </div>
          </fieldset>
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="mt-6 rounded-full border border-[rgba(143,255,208,0.34)] bg-[rgba(143,255,208,0.12)] px-5 py-2.5 text-sm font-semibold uppercase tracking-[0.18em] text-emerald-100 transition disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? 'Saving...' : selectedPair ? 'Update pair' : 'Save pair'}
        </button>
      </form>

      <section className="rounded-3xl border border-white/10 bg-[rgba(8,12,18,0.82)] p-5 shadow-[0_0_0_1px_rgba(143,255,208,0.04)_inset]">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500">Registry</p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-50">Pairs registry</h2>
          </div>
          <div className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
            {items.length} total
          </div>
        </div>

        <div className="mt-5 overflow-hidden rounded-2xl border border-white/10">
          <table className="min-w-full divide-y divide-white/10" aria-label="Pairs registry">
            <thead className="bg-white/5">
              <tr className="text-left text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
                <th className="px-4 py-3">Pair</th>
                <th className="px-4 py-3">Market</th>
                <th className="px-4 py-3 text-right">Editor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {items.map((pair) => {
                const isSelected = pair.pairId === selectedPairId;
                const badgeLabel = pair.marketType === 'FX' ? 'FX' : 'Crypto';

                return (
                  <tr
                    key={pair.id}
                    data-testid={`pair-row-${pair.pairId}`}
                    className={isSelected ? 'bg-[rgba(143,255,208,0.06)]' : 'bg-transparent'}
                  >
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-100"
                        onClick={() => applyDraft(toDraft(pair))}
                        aria-label={`Edit ${pair.symbol} pair`}
                      >
                        {pair.symbol}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] ${
                          pair.marketType === 'FX'
                            ? 'border-sky-400/30 bg-sky-400/10 text-sky-100'
                            : 'border-amber-300/30 bg-amber-300/10 text-amber-100'
                        }`}
                      >
                        {badgeLabel}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-xs font-medium uppercase tracking-[0.18em] text-slate-500">
                      {isSelected ? 'Loaded' : 'Select'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  );
}
