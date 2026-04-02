'use client';

import { useEffect, useId, useMemo, useState, type FormEvent } from 'react';

import { EntityArtifactDialog } from '@/components/artifact/entity-artifact-dialog';
import { Button } from '@/components/ui/button';
import {
  formatDateTimeInput,
  normalizeTradeFormInput,
  type TradeRecord,
  type TradeSubmission,
} from '@/lib/validation/trade-schema';

type TradeFormDialogProps = {
  open: boolean;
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
  mode = 'create',
  initialValues,
  onSubmit,
  onOpenChange,
}: TradeFormDialogProps) {
  const [form, setForm] = useState(() => buildState(initialValues));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const formId = useId();

  useEffect(() => {
    if (open) {
      setForm(buildState(initialValues));
      setError(null);
      setIsSaving(false);
    }
  }, [initialValues, open]);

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

    let payload: TradeSubmission;

    try {
      payload = normalizeTradeFormInput({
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
    } catch {
      setError('Please check the entered values.');
      setIsSaving(false);
      return;
    }

    try {
      await onSubmit(payload);
      onOpenChange?.(false);
    } catch {
      setError('Unable to save the trade.');
    } finally {
      setIsSaving(false);
    }
  };

  const saveLabel = mode === 'edit' ? 'Save changes' : 'Save trade';
  const title = mode === 'edit' ? `Edit trade ${form.id || ''}`.trim() : 'New trade artifact';
  const subtitle =
    mode === 'edit'
      ? 'Update the trade dossier inside the shared artifact shell.'
      : 'Capture a new journal entry inside the same artifact system used for entity details.';

  const meta = (
    <>
      <span className="inline-flex rounded-full border border-border/70 bg-muted/70 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        {mode === 'edit' ? 'Edit mode' : 'Create mode'}
      </span>
      <span className="inline-flex rounded-full border border-border/70 bg-muted/70 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        Trade #{form.id || 'auto'}
      </span>
    </>
  );

  const rail = useMemo(
    () => (
      <div className="space-y-4">
        <section className="space-y-2 rounded-2xl border border-border/70 bg-muted/40 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Artifact state</p>
          <dl className="space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Mode</dt>
              <dd className="font-medium text-foreground">{mode === 'edit' ? 'Edit' : 'Create'}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Trade ID</dt>
              <dd className="font-medium text-foreground">{form.id || 'Auto'}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Direction</dt>
              <dd className="font-medium text-foreground">{form.position}</dd>
            </div>
          </dl>
        </section>

        <section className="space-y-2 rounded-2xl border border-border/70 bg-muted/40 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Capture hints</p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>Use local date and time in `YYYY-MM-DD HH:mm` format.</li>
            <li>Pair is normalized on submit, so raw input is okay.</li>
            <li>Mistakes can be separated by commas or new lines.</li>
          </ul>
        </section>
      </div>
    ),
    [form.id, form.position, mode],
  );

  const content = (
    <form id={formId} onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-2">
          <span className="text-sm font-medium text-foreground">Date &amp; Time</span>
          <input
            type="text"
            value={form.dateTime}
            onChange={(event) => updateField('dateTime', event.target.value)}
            className="w-full rounded-2xl border border-border/70 bg-background/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/20"
            placeholder="2026-03-27 09:30"
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-foreground">Pair</span>
          <input
            type="text"
            value={form.pair}
            onChange={(event) => updateField('pair', event.target.value)}
            className="w-full rounded-2xl border border-border/70 bg-background/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/20"
            placeholder="BTCUSDT"
          />
        </label>

        <label className="space-y-2 md:col-span-2">
          <span className="text-sm font-medium text-foreground">Setup</span>
          <input
            type="text"
            value={form.setup}
            onChange={(event) => updateField('setup', event.target.value)}
            className="w-full rounded-2xl border border-border/70 bg-background/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/20"
            placeholder="Setup#3"
          />
        </label>

        <fieldset className="space-y-2 md:col-span-2">
          <legend className="text-sm font-medium text-foreground">Position</legend>
          <div className="flex flex-wrap gap-3">
            {(['LONG', 'SHORT'] as const).map((position) => {
              const id = `trade-position-${position.toLowerCase()}`;

              return (
                <label
                  key={position}
                  htmlFor={id}
                  className={`flex min-w-28 cursor-pointer items-center gap-2 rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                    form.position === position
                      ? 'border-primary/40 bg-primary/10 text-foreground'
                      : 'border-border/70 bg-background/80 text-muted-foreground hover:border-border hover:bg-muted/60'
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
          <span className="text-sm font-medium text-foreground">Risk, %</span>
          <input
            type="number"
            step="0.1"
            value={form.riskPercent}
            onChange={(event) => updateField('riskPercent', event.target.value)}
            className="w-full rounded-2xl border border-border/70 bg-background/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/20"
            placeholder="1"
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-foreground">RR ratio</span>
          <input
            type="number"
            step="0.1"
            value={form.rrRatio}
            onChange={(event) => updateField('rrRatio', event.target.value)}
            className="w-full rounded-2xl border border-border/70 bg-background/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/20"
            placeholder="2.2"
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-foreground">Profit, %</span>
          <input
            type="number"
            step="0.1"
            value={form.profitPercent}
            onChange={(event) => updateField('profitPercent', event.target.value)}
            className="w-full rounded-2xl border border-border/70 bg-background/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/20"
            placeholder="0"
          />
        </label>

        <div className="space-y-2">
          <span className="text-sm font-medium text-foreground">Flags</span>
          <div className="flex flex-wrap gap-3">
            <label className="flex cursor-pointer items-center gap-2 rounded-2xl border border-border/70 bg-background/80 px-4 py-3 text-sm font-medium text-foreground transition hover:border-border hover:bg-muted/60">
              <input
                type="checkbox"
                checked={form.followPlan}
                onChange={(event) => updateField('followPlan', event.target.checked)}
                className="h-4 w-4 rounded border-border"
              />
              Follow plan
            </label>
            <label className="flex cursor-pointer items-center gap-2 rounded-2xl border border-border/70 bg-background/80 px-4 py-3 text-sm font-medium text-foreground transition hover:border-border hover:bg-muted/60">
              <input
                type="checkbox"
                checked={form.isWin}
                onChange={(event) => updateField('isWin', event.target.checked)}
                className="h-4 w-4 rounded border-border"
              />
              Win
            </label>
          </div>
        </div>

        <label className="space-y-2 md:col-span-2">
          <span className="text-sm font-medium text-foreground">Mistakes</span>
          <textarea
            value={form.mistakes}
            onChange={(event) => updateField('mistakes', event.target.value)}
            className="min-h-28 w-full rounded-2xl border border-border/70 bg-background/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/20"
            placeholder="Loss of context, late entry"
          />
        </label>
      </div>

      {error ? (
        <p className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </form>
  );

  return (
    <EntityArtifactDialog
      open={open}
      title={title}
      subtitle={subtitle}
      meta={meta}
      tabs={[{ value: 'entry', label: 'Entry', content }]}
      rail={rail}
      actions={
        <Button type="submit" form={formId} disabled={isSaving}>
          {isSaving ? 'Saving…' : saveLabel}
        </Button>
      }
      onOpenChange={onOpenChange ?? (() => undefined)}
    />
  );
}
