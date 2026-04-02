'use client';

import { useEffect, useState, type FormEvent } from 'react';

import { EntityArtifactDialog } from '@/components/artifact/entity-artifact-dialog';
import { SetupCard } from '@/components/setups/setup-card';
import { SetupStatsTable } from '@/components/setups/setup-stats-table';
import type { SetupCatalogItem } from '@/lib/catalog-types';

export type SetupArtifactMode = 'create' | 'edit';

export type SetupSubmission = {
  id?: number;
  name: string;
  description?: string | null;
  coverImage?: string | null;
};

type SetupArtifactDialogProps = {
  open: boolean;
  mode?: SetupArtifactMode;
  setup: SetupCatalogItem | null;
  onSubmit?: (values: SetupSubmission) => Promise<unknown> | unknown;
  onOpenChange: (open: boolean) => void;
};

type SetupFormState = {
  name: string;
  description: string;
  coverImage: string;
};

const emptyFormState: SetupFormState = {
  name: '',
  description: '',
  coverImage: '',
};

const buildFormState = (setup: SetupCatalogItem | null) => ({
  name: setup?.name ?? '',
  description: setup?.description ?? '',
  coverImage: setup?.coverImage ?? '',
});

export function SetupArtifactDialog({
  open,
  mode = 'edit',
  setup,
  onSubmit,
  onOpenChange,
}: SetupArtifactDialogProps) {
  const [form, setForm] = useState<SetupFormState>(() => buildFormState(setup));
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setForm(buildFormState(setup));
      setIsSaving(false);
      setErrorMessage(null);
    }
  }, [open, setup]);

  if (!open) {
    return null;
  }

  const updateField = <K extends keyof SetupFormState>(field: K, value: SetupFormState[K]) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const submitSetup = async () => {
    if (!onSubmit) {
      return;
    }

    setIsSaving(true);
    setErrorMessage(null);

    try {
      await onSubmit({
        id: mode === 'edit' ? setup?.setupId ?? undefined : undefined,
        name: form.name,
        description: form.description,
        coverImage: form.coverImage,
      });
    } catch {
      setErrorMessage('Unable to save the setup.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await submitSetup();
  };

  const previewSetup =
    form.name.trim() || form.description.trim() || form.coverImage.trim()
      ? {
          name: form.name.trim() || 'Untitled setup',
          description: form.description || null,
          coverImage: form.coverImage || null,
          tradeCount: setup?.tradeCount ?? 0,
          netProfitPercent: setup?.netProfitPercent ?? 0,
        }
      : mode === 'edit'
        ? setup
        : null;

  const title = mode === 'create' ? 'New setup artifact' : setup?.name ?? 'Setup artifact';
  const subtitle =
    mode === 'create'
      ? 'Capture a new playbook inside the shared artifact shell.'
      : `${setup?.tradeCount ?? 0} linked trades · ${(setup?.winRate ?? 0).toFixed(1)}% win rate`;
  const meta = (
    <>
      <span className="inline-flex rounded-full border border-border/70 bg-muted/70 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        {mode === 'create' ? 'Create mode' : 'Edit mode'}
      </span>
      <span className="inline-flex rounded-full border border-border/70 bg-muted/70 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        Setup #{mode === 'create' ? 'new' : setup?.setupId ?? '—'}
      </span>
    </>
  );

  const definitionContent = (
    <form onSubmit={handleSubmit} className="space-y-5">
      <SetupCard setup={previewSetup} />

      <div className="grid gap-4">
        <label className="space-y-2">
          <span className="text-sm font-medium text-foreground">Setup name</span>
          <input
            aria-label="Setup name"
            type="text"
            value={form.name}
            onChange={(event) => updateField('name', event.target.value)}
            className="w-full rounded-2xl border border-border/70 bg-background/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/20"
            placeholder="Breakout continuation"
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-foreground">Description</span>
          <textarea
            aria-label="Description"
            value={form.description}
            onChange={(event) => updateField('description', event.target.value)}
            className="min-h-32 w-full rounded-2xl border border-border/70 bg-background/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/20"
            placeholder="Describe the valid conditions, invalidation, and execution context."
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-foreground">Cover image</span>
          <input
            aria-label="Cover image"
            type="text"
            value={form.coverImage}
            onChange={(event) => updateField('coverImage', event.target.value)}
            className="w-full rounded-2xl border border-border/70 bg-background/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/20"
            placeholder="https://"
          />
        </label>
      </div>
    </form>
  );

  const galleryContent = form.coverImage.trim() ? (
    <section className="space-y-4 rounded-2xl border border-border/70 bg-background/70 p-5">
      <div className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Setup gallery</p>
        <h3 className="text-lg font-semibold text-foreground">Primary reference</h3>
      </div>
      <img
        src={form.coverImage}
        alt={`${(form.name.trim() || setup?.name || 'Setup').trim()} cover`}
        className="max-h-[28rem] w-full rounded-2xl object-cover"
      />
      <p className="text-sm text-muted-foreground">
        Use this reference to anchor the visual pattern that belongs to the setup dossier.
      </p>
    </section>
  ) : (
    <div className="rounded-2xl border border-dashed border-border/70 bg-muted/20 px-5 py-10 text-sm text-muted-foreground">
      {mode === 'create'
        ? 'Add a cover image or screenshot after the setup is saved.'
        : 'No cover image attached to this setup yet.'}
    </div>
  );

  const performanceContent =
    mode === 'create' ? (
      <div className="rounded-2xl border border-dashed border-border/70 bg-muted/20 px-5 py-10 text-sm text-muted-foreground">
        Performance cards appear after trades are linked to this setup.
      </div>
    ) : (
      <div className="space-y-4">
        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-border/70 bg-muted/35 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Trades</p>
            <p className="mt-2 font-semibold text-foreground">{setup?.tradeCount ?? 0}</p>
          </div>
          <div className="rounded-2xl border border-border/70 bg-muted/35 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Win rate</p>
            <p className="mt-2 font-semibold text-foreground">{(setup?.winRate ?? 0).toFixed(1)}%</p>
          </div>
          <div className="rounded-2xl border border-border/70 bg-muted/35 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Avg RR</p>
            <p className="mt-2 font-semibold text-foreground">{(setup?.avgRR ?? 0).toFixed(2)}R</p>
          </div>
          <div className="rounded-2xl border border-border/70 bg-muted/35 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Follow plan</p>
            <p className="mt-2 font-semibold text-foreground">{(setup?.followPlanRate ?? 0).toFixed(1)}%</p>
          </div>
        </section>
        <SetupStatsTable setup={setup} />
      </div>
    );

  const tradesContent =
    mode === 'create' ? (
      <div className="rounded-2xl border border-dashed border-border/70 bg-muted/20 px-5 py-10 text-sm text-muted-foreground">
        Linked trades will appear here after the setup is saved and referenced by journal entries.
      </div>
    ) : (
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-border/70 bg-background/70 p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Trade coverage</p>
          <h3 className="mt-3 text-lg font-semibold text-foreground">{setup?.tradeCount ?? 0} linked trades</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            The registry keeps this setup connected to its journal performance without leaving the artifact.
          </p>
        </section>
        <section className="rounded-2xl border border-border/70 bg-background/70 p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Execution discipline</p>
          <h3 className="mt-3 text-lg font-semibold text-foreground">{(setup?.followPlanRate ?? 0).toFixed(1)}% followed plan</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Use this view to decide whether the playbook is producing clean, repeatable behavior.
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
            <dt className="text-muted-foreground">Setup ID</dt>
            <dd className="font-medium text-foreground">{mode === 'create' ? 'Pending' : setup?.setupId ?? '—'}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Linked trades</dt>
            <dd className="font-medium text-foreground">{setup?.tradeCount ?? 0}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Cover</dt>
            <dd className="font-medium text-foreground">{form.coverImage.trim() ? 'Attached' : 'Empty'}</dd>
          </div>
        </dl>
      </section>

      <section className="rounded-2xl border border-border/70 bg-background/70 p-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
          {mode === 'create' ? 'Capture hints' : 'Performance snapshot'}
        </p>
        {mode === 'create' ? (
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>Start with the playbook name and ideal conditions.</li>
            <li>Add the visual reference once you have a clean example.</li>
            <li>Trades and performance tabs populate after the setup is in use.</li>
          </ul>
        ) : (
          <dl className="mt-3 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Win rate</dt>
              <dd className="font-medium text-foreground">{(setup?.winRate ?? 0).toFixed(1)}%</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Avg RR</dt>
              <dd className="font-medium text-foreground">{(setup?.avgRR ?? 0).toFixed(2)}R</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Net profit</dt>
              <dd className="font-medium text-foreground">
                {(setup?.netProfitPercent ?? 0) >= 0 ? '+' : ''}
                {(setup?.netProfitPercent ?? 0).toFixed(1)}%
              </dd>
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
      onClick={submitSetup}
      disabled={isSaving || !onSubmit}
      className="rounded-full border border-primary/40 bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:border-border/70 disabled:bg-muted disabled:text-muted-foreground"
    >
      {isSaving ? 'Saving…' : 'Save setup'}
    </button>
  );

  return (
    <EntityArtifactDialog
      open={open}
      title={title}
      subtitle={subtitle}
      meta={meta}
      actions={actions}
      rail={rail}
      onOpenChange={onOpenChange}
      tabs={[
        { value: 'definition', label: 'Definition', content: definitionContent },
        { value: 'gallery', label: 'Gallery', content: galleryContent },
        { value: 'performance', label: 'Performance', content: performanceContent },
        { value: 'trades', label: 'Trades', content: tradesContent },
      ]}
    />
  );
}
