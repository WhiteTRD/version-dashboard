'use client';

import { useState, type FormEvent } from 'react';

type PairSubmission = {
  symbol: string;
  marketType: 'FX' | 'CRYPTO';
};

type PairsWorkspaceProps = {
  onSubmit: (values: PairSubmission) => Promise<unknown> | unknown;
};

export function PairsWorkspace({ onSubmit }: PairsWorkspaceProps) {
  const [symbol, setSymbol] = useState('');
  const [marketType, setMarketType] = useState<PairSubmission['marketType']>('FX');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);

    try {
      await onSubmit({
        symbol,
        marketType,
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <label className="space-y-2 block">
        <span className="text-sm font-medium text-slate-700">Symbol</span>
        <input
          aria-label="Symbol"
          type="text"
          value={symbol}
          onChange={(event) => setSymbol(event.target.value)}
          className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-950 outline-none"
          placeholder="BTCUSDT"
        />
      </label>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-slate-700">Market type</legend>
        <div className="flex gap-3">
          {(['FX', 'CRYPTO'] as const).map((value) => (
            <label
              key={value}
              className="flex cursor-pointer items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700"
            >
              <input
                type="radio"
                name="marketType"
                value={value}
                checked={marketType === value}
                onChange={() => setMarketType(value)}
              />
              <span>{value === 'FX' ? 'FX' : 'Crypto'}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <button
        type="submit"
        disabled={isSaving}
        className="rounded-full bg-slate-950 px-5 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSaving ? 'Saving...' : 'Save pair'}
      </button>
    </form>
  );
}
