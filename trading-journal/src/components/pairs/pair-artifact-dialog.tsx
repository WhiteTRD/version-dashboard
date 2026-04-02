'use client';

import { useEffect, useState, type FormEvent } from 'react';

import { EntityArtifactDialog } from '@/components/artifact/entity-artifact-dialog';
import type { PairCatalogItem } from '@/lib/catalog-types';

export type PairArtifactMode = 'create' | 'edit';

export type PairSubmission = {
  id?: number;
  symbol: string;
  marketType: 'FX' | 'CRYPTO';
};

type PairArtifactDialogProps = {
  open: boolean;
  mode?: PairArtifactMode;
  pair: PairCatalogItem | null;
  onSubmit?: (values: PairSubmission) => Promise<unknown> | unknown;
  onOpenChange: (open: boolean) => void;
};

type PairFormState = {
  symbol: string;
  marketType: 'FX' | 'CRYPTO';
};

const buildFormState = (pair: PairCatalogItem | null) => ({
  symbol: pair?.symbol ?? '',
  marketType: pair?.marketType ?? 'FX',
});

export function PairArtifactDialog({
  open,
  mode = 'edit',
  pair,
  onSubmit,
  onOpenChange,
}: PairArtifactDialogProps) {
  const [form, setForm] = useState<PairFormState>(() => buildFormState(pair));
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setForm(buildFormState(pair));
      setIsSaving(false);
      setErrorMessage(null);
    }
  }, [open, pair]);

  if (!open) {
    return null;
  }

  const updateField = <K extends keyof PairFormState>(field: K, value: PairFormState[K]) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const submitPair = async () => {
    if (!onSubmit) {
      return;
    }

    setIsSaving(true);
    setErrorMessage(null);

    try {
      await onSubmit({
        id: mode === 'edit' ? pair?.pairId : undefined,
        symbol: form.symbol,
        marketType: form.marketType,
      });
    } catch {
      setErrorMessage('Unable to save the pair.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await submitPair();
  };

  const marketLabel = form.marketType === 'FX' ? 'FX' : 'Crypto';
  const contextHeading = form.marketType === 'FX' ? 'FX execution context' : 'Crypto execution context';

  const overviewContent = (
    <form onSubmit={handleSubmit} className="space-y-5">
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-border/70 bg-muted/35 p-4 sm:col-span-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Instrument</p>
          <h3 className="mt-2 text-lg font-semibold uppercase tracking-[0.12em] text-foreground">
            {form.symbol.trim() || 'Pending symbol'}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {mode === 'create'
              ? 'Define the symbol and market before saving the registry item.'
              : 'Use the artifact to keep the registry entry and its context in one place.'}
          </p>
        </div>
        <div className="rounded-2xl border border-border/70 bg-muted/35 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Market</p>
          <p className="mt-2 font-semibold text-foreground">{marketLabel}</p>
        </div>
        <div className="rounded-2xl border border-border/70 bg-muted/35 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Linked trades</p>
          <p className="mt-2 font-semibold text-foreground">{pair?.tradeCount ?? 0}</p>
        </div>
      </section>

      <div className="grid gap-4">
        <label className="space-y-2">
          <span className="text-sm font-medium text-foreground">Symbol</span>
          <input
            aria-label="Symbol"
            type="text"
            value={form.symbol}
            onChange={(event) => updateField('symbol', event.target.value)}
            className="w-full rounded-2xl border border-border/70 bg-background/80 px-4 py-3 text-sm uppercase tracking-[0.12em] text-foreground outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/20"
            placeholder="BTCUSDT"
            spellCheck={false}
          />
        </label>

        <fieldset className="space-y-3">
          <legend className="text-sm font-medium text-foreground">Market type</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {(['FX', 'CRYPTO'] as const).map((value) => {
              const isActive = form.marketType === value;

              return (
                <label
                  key={value}
                  className={`flex cursor-pointer items-center justify-between rounded-2xl border px-4 py-3 text-sm font-semibold uppercase tracking-[0.16em] transition ${
                    isActive
                      ? 'border-primary/40 bg-primary/10 text-foreground'
                      : 'border-border/70 bg-background/80 text-muted-foreground hover:bg-muted/50'
                  }`}
                >
                  <span>{value === 'FX' ? 'FX' : 'Crypto'}</span>
                  <input
                    type="radio"
                    aria-label={value === 'FX' ? 'FX' : 'Crypto'}
                    name="marketType"
                    value={value}
                    checked={isActive}
                    onChange={() => updateField('marketType', value)}
                  />
                </label>
              );
            })}
          </div>
        </fieldset>
      </div>
    </form>
  );

  const performanceContent =
    mode === 'create' ? (
      <div className="rounded-2xl border border-dashed border-border/70 bg-muted/20 px-5 py-10 text-sm text-muted-foreground">
        Performance appears once trades reference this pair.
      </div>
    ) : (
      <div className="space-y-4">
        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-border/70 bg-muted/35 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Win rate</p>
            <p className="mt-2 font-semibold text-foreground">{(pair?.winRate ?? 0).toFixed(1)}%</p>
          </div>
          <div className="rounded-2xl border border-border/70 bg-muted/35 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Avg RR</p>
            <p className="mt-2 font-semibold text-foreground">{(pair?.avgRR ?? 0).toFixed(2)}R</p>
          </div>
          <div className="rounded-2xl border border-border/70 bg-muted/35 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Net profit</p>
            <p className="mt-2 font-semibold text-foreground">
              {(pair?.netProfitPercent ?? 0) >= 0 ? '+' : ''}
              {(pair?.netProfitPercent ?? 0).toFixed(1)}%
            </p>
          </div>
          <div className="rounded-2xl border border-border/70 bg-muted/35 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Follow plan</p>
            <p className="mt-2 font-semibold text-foreground">{(pair?.followPlanRate ?? 0).toFixed(1)}%</p>
          </div>
        </section>
      </div>
    );

  const tradesContent =
    mode === 'create' ? (
      <div className="rounded-2xl border border-dashed border-border/70 bg-muted/20 px-5 py-10 text-sm text-muted-foreground">
        Trade history appears after the pair is saved and used in the journal.
      </div>
    ) : (
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-border/70 bg-background/70 p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Coverage</p>
          <h3 className="mt-3 text-lg font-semibold text-foreground">{pair?.tradeCount ?? 0} linked trades</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Journal entries carrying this symbol stay grouped under the same artifact.
          </p>
        </section>
        <section className="rounded-2xl border border-border/70 bg-background/70 p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Discipline</p>
          <h3 className="mt-3 text-lg font-semibold text-foreground">
            {(pair?.followPlanRate ?? 0).toFixed(1)}% followed plan
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Use this snapshot to decide whether the instrument behaves cleanly for your playbook universe.
          </p>
        </section>
      </div>
    );

  const contextContent = (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="rounded-2xl border border-border/70 bg-background/70 p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Context</p>
        <h3 className="mt-3 text-lg font-semibold text-foreground">{contextHeading}</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          {form.marketType === 'FX'
            ? 'FX symbols usually carry session-driven context, macro catalysts, and tighter spread assumptions.'
            : 'Crypto symbols often carry sessionless volatility, weekend liquidity shifts, and exchange-specific context.'}
        </p>
      </section>
      <section className="rounded-2xl border border-border/70 bg-background/70 p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Registry role</p>
        <p className="mt-3 text-sm text-muted-foreground">
          This registry artifact defines how the symbol appears in blotter capture, reviews, and aggregated analytics.
        </p>
      </section>
    </div>
  );

  const rail = (
    <div className="space-y-4">
      <section className="rounded-2xl border border-border/70 bg-background/70 p-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Artifact state</p>
        <dl className="mt-3 space-y-3 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Mode</dt>
            <dd className="font-medium text-foreground">{mode === 'create' ? 'Create mode' : 'Edit mode'}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Pair ID</dt>
            <dd className="font-medium text-foreground">{mode === 'create' ? 'Pending' : pair?.pairId ?? '—'}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Market</dt>
            <dd className="font-medium text-foreground">{marketLabel}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Trades</dt>
            <dd className="font-medium text-foreground">{pair?.tradeCount ?? 0}</dd>
          </div>
        </dl>
      </section>

      <section className="rounded-2xl border border-border/70 bg-background/70 p-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
          {mode === 'create' ? 'Capture hints' : 'Instrument snapshot'}
        </p>
        {mode === 'create' ? (
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>Use the raw broker or exchange symbol you journal against.</li>
            <li>Pick the market type before saving so analytics can group it correctly.</li>
            <li>Performance and trades tabs fill in once journal entries accumulate.</li>
          </ul>
        ) : (
          <dl className="mt-3 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Symbol</dt>
              <dd className="font-medium uppercase tracking-[0.12em] text-foreground">{pair?.symbol ?? form.symbol ?? '—'}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Win rate</dt>
              <dd className="font-medium text-foreground">{(pair?.winRate ?? 0).toFixed(1)}%</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Avg RR</dt>
              <dd className="font-medium text-foreground">{(pair?.avgRR ?? 0).toFixed(2)}R</dd>
            </div>
          </dl>
        )}
      </section>

      {errorMessage ? (
        <section className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">{errorMessage}</section>
      ) : null}
    </div>
  );

  const actions = (
    <button
      type="button"
      onClick={submitPair}
      disabled={isSaving || !onSubmit}
      className="rounded-full border border-primary/40 bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:border-border/70 disabled:bg-muted disabled:text-muted-foreground"
    >
      {isSaving ? 'Saving…' : 'Save pair'}
    </button>
  );

  return (
    <EntityArtifactDialog
      open={open}
      title={mode === 'create' ? 'New pair artifact' : pair?.symbol ?? 'Pair artifact'}
      subtitle={
        mode === 'create'
          ? 'Capture a new instrument inside the shared artifact shell.'
          : `${marketLabel} market · ${pair?.tradeCount ?? 0} linked trades`
      }
      meta={
        <>
          <span className="inline-flex rounded-full border border-border/70 bg-muted/70 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            {mode === 'create' ? 'Create mode' : 'Edit mode'}
          </span>
          <span className="inline-flex rounded-full border border-border/70 bg-muted/70 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Pair #{mode === 'create' ? 'new' : pair?.pairId ?? '—'}
          </span>
        </>
      }
      actions={actions}
      rail={rail}
      onOpenChange={onOpenChange}
      tabs={[
        { value: 'overview', label: 'Overview', content: overviewContent },
        { value: 'performance', label: 'Performance', content: performanceContent },
        { value: 'trades', label: 'Trades', content: tradesContent },
        { value: 'context', label: 'Context', content: contextContent },
      ]}
    />
  );
}
