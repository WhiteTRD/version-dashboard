'use client';

import { useEffect, useState, type FormEvent } from 'react';

import {
  formatDateTimeInput,
  normalizeTradeFormInput,
  type TradeRecord,
  type TradeSubmission,
} from '@/lib/validation/trade-schema';

type TradeFormDialogProps = {
  open: boolean;
  panelId?: string;
  mode?: 'create' | 'edit';
  initialValues?: Partial<TradeRecord>;
  onSubmit: (values: TradeSubmission) => Promise<unknown> | unknown;
  onOpenChange?: (open: boolean) => void;
};

type TradeFormState = {
  id: string;
  dateTime: string;
  pair: string;
  setup: string;
  position: 'LONG' | 'SHORT';
  riskPercent: string;
  rrRatio: string;
  followPlan: boolean;
  isWin: boolean;
  profitPercent: string;
  mistakes: string;
};

const createBlankState = (): TradeFormState => ({
  id: '',
  dateTime: '',
  pair: '',
  setup: '',
  position: 'LONG',
  riskPercent: '',
  rrRatio: '',
  followPlan: false,
  isWin: false,
  profitPercent: '',
  mistakes: '',
});

const toInputValue = (value?: number) => (value === undefined ? '' : String(value));

const buildState = (initialValues?: Partial<TradeRecord>): TradeFormState => {
  const blank = createBlankState();

  if (!initialValues) {
    return blank;
  }

  return {
    ...blank,
    id: toInputValue(initialValues.id),
    dateTime: initialValues.dateTimeIso ? formatDateTimeInput(initialValues.dateTimeIso) : blank.dateTime,
    pair: initialValues.pair ?? '',
    setup: initialValues.setup ?? '',
    position: initialValues.position ?? 'LONG',
    riskPercent: toInputValue(initialValues.riskPercent),
    rrRatio: toInputValue(initialValues.rrRatio),
    followPlan: initialValues.followPlan ?? false,
    isWin: initialValues.isWin ?? false,
    profitPercent: toInputValue(initialValues.profitPercent),
    mistakes: initialValues.mistakes?.join('\n') ?? '',
  };
};

export function TradeFormDialog({
  open,
  panelId,
  mode = 'create',
  initialValues,
  onSubmit,
  onOpenChange,
}: TradeFormDialogProps) {
  const [form, setForm] = useState(() => buildState(initialValues));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setForm(buildState(initialValues));
      setError(null);
      setIsSaving(false);
    }
  }, [initialValues, open]);

  if (!open) {
    return null;
  }

  const updateField = <K extends keyof TradeFormState>(field: K, value: TradeFormState[K]) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSaving(true);

    try {
      const payload = normalizeTradeFormInput({
        id: form.id,
        dateTime: form.dateTime,
        pair: form.pair,
        setup: form.setup,
        position: form.position,
        riskPercent: form.riskPercent,
        rrRatio: form.rrRatio,
        followPlan: form.followPlan,
        isWin: form.isWin,
        profitPercent: form.profitPercent,
        mistakes: form.mistakes,
      });

      await onSubmit(payload);
      onOpenChange?.(false);
    } catch (submissionError) {
      setError(submissionError instanceof Error ? 'Please check the entered values.' : 'Unable to save the trade.');
    } finally {
      setIsSaving(false);
    }
  };

  const saveLabel = mode === 'edit' ? 'Save changes' : 'Save trade';

  return (
    <section
      id={panelId}
      role="region"
      aria-labelledby="trade-form-dialog-title"
      className="rounded-3xl border border-emerald-400/10 bg-[rgba(8,12,18,0.9)] shadow-[0_0_0_1px_rgba(143,255,208,0.04)_inset]"
    >
      <div className="border-b border-slate-800/80 px-6 py-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-200/70">
              {mode === 'edit' ? 'Edit trade' : 'New trade'}
            </p>
            <h2 id="trade-form-dialog-title" className="text-2xl font-semibold tracking-tight text-slate-50">
              Quick trade entry
            </h2>
            <p className="text-sm text-slate-400">
              Fast desktop capture with ISO datetime preserved for storage and sorting.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-full border border-emerald-400/15 bg-emerald-400/8 px-3 py-1.5 text-xs font-medium text-emerald-100/80">
              Trade #{form.id || 'auto'}
            </div>
            <button
              type="button"
              onClick={() => onOpenChange?.(false)}
              className="rounded-full border border-slate-700/80 px-3 py-1.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-slate-50"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 px-6 py-6">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-200">Date &amp; Time</span>
            <input
              type="text"
              value={form.dateTime}
              onChange={(event) => updateField('dateTime', event.target.value)}
              className="w-full rounded-2xl border border-slate-700/80 bg-slate-950/65 px-4 py-3 text-sm text-slate-50 outline-none transition focus:border-emerald-300/40 focus:bg-slate-950"
              placeholder="2026-03-27 09:30"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-200">Pair</span>
            <input
              type="text"
              value={form.pair}
              onChange={(event) => updateField('pair', event.target.value)}
              className="w-full rounded-2xl border border-slate-700/80 bg-slate-950/65 px-4 py-3 text-sm text-slate-50 outline-none transition focus:border-emerald-300/40 focus:bg-slate-950"
              placeholder="BTCUSDT"
            />
          </label>

          <label className="space-y-2 md:col-span-2">
            <span className="text-sm font-medium text-slate-200">Setup</span>
            <input
              type="text"
              value={form.setup}
              onChange={(event) => updateField('setup', event.target.value)}
              className="w-full rounded-2xl border border-slate-700/80 bg-slate-950/65 px-4 py-3 text-sm text-slate-50 outline-none transition focus:border-emerald-300/40 focus:bg-slate-950"
              placeholder="Setup#3"
            />
          </label>

          <fieldset className="space-y-2 md:col-span-2">
            <legend className="text-sm font-medium text-slate-200">Position</legend>
            <div className="flex flex-wrap gap-3">
              {(['LONG', 'SHORT'] as const).map((position) => {
                const id = `trade-position-${position.toLowerCase()}`;

                return (
                  <label
                    key={position}
                    htmlFor={id}
                    className={`flex min-w-28 cursor-pointer items-center gap-2 rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                      form.position === position
                        ? 'border-emerald-300/40 bg-emerald-300/14 text-emerald-50'
                        : 'border-slate-700/80 bg-slate-950/65 text-slate-300 hover:border-slate-600 hover:bg-slate-900'
                    }`}
                  >
                    <input
                      id={id}
                      type="radio"
                      name="position"
                      value={position}
                      checked={form.position === position}
                      onChange={() => updateField('position', position)}
                      className="sr-only"
                    />
                    <span>{position === 'LONG' ? 'Long' : 'Short'}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-200">Risk, %</span>
            <input
              type="number"
              step="0.1"
              value={form.riskPercent}
              onChange={(event) => updateField('riskPercent', event.target.value)}
              className="w-full rounded-2xl border border-slate-700/80 bg-slate-950/65 px-4 py-3 text-sm text-slate-50 outline-none transition focus:border-emerald-300/40 focus:bg-slate-950"
              placeholder="1"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-200">RR ratio</span>
            <input
              type="number"
              step="0.1"
              value={form.rrRatio}
              onChange={(event) => updateField('rrRatio', event.target.value)}
              className="w-full rounded-2xl border border-slate-700/80 bg-slate-950/65 px-4 py-3 text-sm text-slate-50 outline-none transition focus:border-emerald-300/40 focus:bg-slate-950"
              placeholder="2.2"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-200">Profit, %</span>
            <input
              type="number"
              step="0.1"
              value={form.profitPercent}
              onChange={(event) => updateField('profitPercent', event.target.value)}
              className="w-full rounded-2xl border border-slate-700/80 bg-slate-950/65 px-4 py-3 text-sm text-slate-50 outline-none transition focus:border-emerald-300/40 focus:bg-slate-950"
              placeholder="0"
            />
          </label>

          <div className="space-y-2">
            <span className="text-sm font-medium text-slate-200">Flags</span>
            <div className="flex flex-wrap gap-3">
              <label className="flex cursor-pointer items-center gap-2 rounded-2xl border border-slate-700/80 bg-slate-950/65 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-900">
                <input
                  type="checkbox"
                  checked={form.followPlan}
                  onChange={(event) => updateField('followPlan', event.target.checked)}
                  className="h-4 w-4 rounded border-slate-500 bg-slate-900 text-emerald-300"
                />
                Follow plan
              </label>
              <label className="flex cursor-pointer items-center gap-2 rounded-2xl border border-slate-700/80 bg-slate-950/65 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-900">
                <input
                  type="checkbox"
                  checked={form.isWin}
                  onChange={(event) => updateField('isWin', event.target.checked)}
                  className="h-4 w-4 rounded border-slate-500 bg-slate-900 text-emerald-300"
                />
                Win
              </label>
            </div>
          </div>

          <label className="space-y-2 md:col-span-2">
            <span className="text-sm font-medium text-slate-200">Mistakes</span>
            <textarea
              value={form.mistakes}
              onChange={(event) => updateField('mistakes', event.target.value)}
              className="min-h-28 w-full rounded-2xl border border-slate-700/80 bg-slate-950/65 px-4 py-3 text-sm text-slate-50 outline-none transition focus:border-emerald-300/40 focus:bg-slate-950"
              placeholder="Lost of context, late entry"
            />
          </label>
        </div>

        {error ? (
          <p className="rounded-2xl border border-rose-500/40 bg-rose-500/12 px-4 py-3 text-sm text-rose-200">
            {error}
          </p>
        ) : null}

        <div className="flex items-center justify-end gap-3 border-t border-slate-800/80 pt-5">
          <button
            type="button"
            onClick={() => onOpenChange?.(false)}
            className="rounded-full border border-slate-700/80 px-5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="rounded-full bg-emerald-300/90 px-5 py-2.5 text-sm font-medium text-slate-950 transition hover:bg-emerald-200 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? 'Saving...' : saveLabel}
          </button>
        </div>
      </form>
    </section>
  );
}
