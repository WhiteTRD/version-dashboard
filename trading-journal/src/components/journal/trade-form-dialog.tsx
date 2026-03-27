'use client';

import { useEffect, useState, type FormEvent } from 'react';

import {
  formatDateTimeInput,
  parseMistakesInput,
  tradeSchema,
  type TradeRecord,
} from '@/lib/validation/trade-schema';

type TradeFormDialogProps = {
  open: boolean;
  mode?: 'create' | 'edit';
  initialValues?: Partial<TradeRecord>;
  onSubmit: (values: TradeRecord) => Promise<unknown> | unknown;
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
      const payload = tradeSchema.parse({
        id: form.id ? Number(form.id) : undefined,
        dateTimeIso: form.dateTime,
        pair: form.pair.trim(),
        setup: form.setup.trim(),
        position: form.position,
        riskPercent: form.riskPercent,
        rrRatio: form.rrRatio,
        followPlan: form.followPlan,
        isWin: form.isWin,
        profitPercent: Number(form.profitPercent || 0),
        mistakes: parseMistakesInput(form.mistakes),
      });

      await onSubmit(payload);
      onOpenChange?.(false);
    } catch (submissionError) {
      setError(
        submissionError instanceof Error ? submissionError.message : 'Unable to save the trade.',
      );
    } finally {
      setIsSaving(false);
    }
  };

  const saveLabel = mode === 'edit' ? 'Save changes' : 'Save trade';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[2px]"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onOpenChange?.(false);
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="trade-form-dialog-title"
        className="w-full max-w-3xl rounded-3xl border border-slate-200 bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
              {mode === 'edit' ? 'Edit trade' : 'New trade'}
            </p>
            <h2 id="trade-form-dialog-title" className="text-2xl font-semibold tracking-tight text-slate-950">
              Quick trade entry
            </h2>
            <p className="text-sm text-slate-600">
              Fast desktop capture with ISO datetime preserved for storage and sorting.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
              Trade #{form.id || 'auto'}
            </div>
            <button
              type="button"
              onClick={() => onOpenChange?.(false)}
              className="rounded-full border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
            >
              Close
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 px-6 py-6">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Date &amp; Time</span>
              <input
                type="text"
                value={form.dateTime}
                onChange={(event) => updateField('dateTime', event.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-950 outline-none transition focus:border-slate-300 focus:bg-white"
                placeholder="2026-03-27 09:30"
              />
            </label>

            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Pair</span>
              <input
                type="text"
                value={form.pair}
                onChange={(event) => updateField('pair', event.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-950 outline-none transition focus:border-slate-300 focus:bg-white"
                placeholder="BTCUSDT"
              />
            </label>

            <label className="space-y-2 md:col-span-2">
              <span className="text-sm font-medium text-slate-700">Setup</span>
              <input
                type="text"
                value={form.setup}
                onChange={(event) => updateField('setup', event.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-950 outline-none transition focus:border-slate-300 focus:bg-white"
                placeholder="Setup#3"
              />
            </label>

            <fieldset className="space-y-2 md:col-span-2">
              <legend className="text-sm font-medium text-slate-700">Position</legend>
              <div className="flex flex-wrap gap-3">
                {(['LONG', 'SHORT'] as const).map((position) => {
                  const id = `trade-position-${position.toLowerCase()}`;

                  return (
                    <label
                      key={position}
                      htmlFor={id}
                      className={`flex min-w-28 cursor-pointer items-center gap-2 rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                        form.position === position
                          ? 'border-slate-950 bg-slate-950 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-slate-100'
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
              <span className="text-sm font-medium text-slate-700">Risk, %</span>
              <input
                type="number"
                step="0.1"
                value={form.riskPercent}
                onChange={(event) => updateField('riskPercent', event.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-950 outline-none transition focus:border-slate-300 focus:bg-white"
                placeholder="1"
              />
            </label>

            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">RR ratio</span>
              <input
                type="number"
                step="0.1"
                value={form.rrRatio}
                onChange={(event) => updateField('rrRatio', event.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-950 outline-none transition focus:border-slate-300 focus:bg-white"
                placeholder="2.2"
              />
            </label>

            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Profit, %</span>
              <input
                type="number"
                step="0.1"
                value={form.profitPercent}
                onChange={(event) => updateField('profitPercent', event.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-950 outline-none transition focus:border-slate-300 focus:bg-white"
                placeholder="0"
              />
            </label>

            <div className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Flags</span>
              <div className="flex flex-wrap gap-3">
                <label className="flex cursor-pointer items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-100">
                  <input
                    type="checkbox"
                    checked={form.followPlan}
                    onChange={(event) => updateField('followPlan', event.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-slate-950"
                  />
                  Follow plan
                </label>
                <label className="flex cursor-pointer items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-100">
                  <input
                    type="checkbox"
                    checked={form.isWin}
                    onChange={(event) => updateField('isWin', event.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-slate-950"
                  />
                  Win
                </label>
              </div>
            </div>

            <label className="space-y-2 md:col-span-2">
              <span className="text-sm font-medium text-slate-700">Mistakes</span>
              <textarea
                value={form.mistakes}
                onChange={(event) => updateField('mistakes', event.target.value)}
                className="min-h-28 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-950 outline-none transition focus:border-slate-300 focus:bg-white"
                placeholder="Lost of context, late entry"
              />
            </label>
          </div>

          {error ? (
            <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </p>
          ) : null}

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-5">
            <button
              type="button"
              onClick={() => onOpenChange?.(false)}
              className="rounded-full border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-full bg-slate-950 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? 'Saving...' : saveLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
