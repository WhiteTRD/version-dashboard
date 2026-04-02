'use client';

import { useState, type FormEvent } from 'react';
import { SetupCard } from '@/components/setups/setup-card';
import { SetupStatsTable } from '@/components/setups/setup-stats-table';
import type { ArtifactRouteState } from '@/lib/artifact-route';

export type SetupGalleryItem = {
  id: string;
  setupId?: number | null;
  name: string;
  description?: string | null;
  coverImage?: string | null;
  tradeCount?: number;
  winRate?: number;
  avgRR?: number;
  netProfitPercent?: number;
  followPlanRate?: number;
};

type SetupGalleryProps = {
  setups: SetupGalleryItem[];
  onSubmit?: (input: {
    id?: number;
    name: string;
    description?: string | null;
    coverImage?: string | null;
  }) => Promise<unknown> | unknown;
  artifactRoute?: ArtifactRouteState;
};

type SetupDraft = {
  id?: number;
  name: string;
  description: string;
  coverImage: string;
};

const emptyDraft: SetupDraft = {
  name: '',
  description: '',
  coverImage: '',
};

const sortSetups = (setups: SetupGalleryItem[]) => [...setups].sort((left, right) => left.name.localeCompare(right.name));

const toDraft = (setup: SetupGalleryItem): SetupDraft => ({
  id: setup.setupId ?? undefined,
  name: setup.name,
  description: setup.description ?? '',
  coverImage: setup.coverImage ?? '',
});

const resolveNullableStringField = (
  record: { description?: unknown; coverImage?: unknown },
  key: 'description' | 'coverImage',
  fallback: string | null,
) => {
  if (!(key in record)) {
    return fallback;
  }

  const value = record[key];
  return typeof value === 'string' || value === null ? value : fallback;
};

export function SetupGallery({ setups, onSubmit }: SetupGalleryProps) {
  const [items, setItems] = useState(() => sortSetups(setups));
  const [selectedSetupId, setSelectedSetupId] = useState<number | null>(setups[0]?.setupId ?? null);
  const [name, setName] = useState(setups[0]?.name ?? '');
  const [description, setDescription] = useState(setups[0]?.description ?? '');
  const [coverImage, setCoverImage] = useState(setups[0]?.coverImage ?? '');
  const [isSaving, setIsSaving] = useState(false);
  const selectedSetup = selectedSetupId === null ? null : items.find((setup) => setup.setupId === selectedSetupId) ?? null;

  const applyDraft = (draft: SetupDraft) => {
    setSelectedSetupId(draft.id ?? null);
    setName(draft.name);
    setDescription(draft.description);
    setCoverImage(draft.coverImage);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!onSubmit) {
      return;
    }

    setIsSaving(true);

    try {
      const submission = {
        id: selectedSetupId ?? undefined,
        name,
        description,
        coverImage,
      };
      const savedSetup = await onSubmit(submission);

      if (
        savedSetup &&
        typeof savedSetup === 'object' &&
        'id' in savedSetup &&
        typeof savedSetup.id === 'number' &&
        'name' in savedSetup &&
        typeof savedSetup.name === 'string'
      ) {
        const savedSetupRecord = savedSetup as {
          id: number;
          name: string;
          description?: unknown;
          coverImage?: unknown;
        };
        const existingSetup = items.find((setup) => setup.setupId === savedSetup.id);
        const nextSetup: SetupGalleryItem = {
          id: String(savedSetupRecord.id),
          setupId: savedSetupRecord.id,
          name: savedSetupRecord.name,
          description: resolveNullableStringField(savedSetupRecord, 'description', existingSetup?.description ?? null),
          coverImage: resolveNullableStringField(savedSetupRecord, 'coverImage', existingSetup?.coverImage ?? null),
          tradeCount: existingSetup?.tradeCount ?? 0,
          winRate: existingSetup?.winRate ?? 0,
          avgRR: existingSetup?.avgRR ?? 0,
          netProfitPercent: existingSetup?.netProfitPercent ?? 0,
          followPlanRate: existingSetup?.followPlanRate ?? 0,
        };

        setItems((current) => {
          const remaining = current.filter((setup) => setup.setupId !== nextSetup.setupId);
          return sortSetups([...remaining, nextSetup]);
        });
        applyDraft(toDraft(nextSetup));
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="grid gap-4 xl:grid-cols-[minmax(280px,0.8fr)_minmax(0,1.2fr)]">
      <section className="rounded-3xl border border-white/10 bg-[rgba(8,12,18,0.82)] p-5 shadow-[0_0_0_1px_rgba(143,255,208,0.04)_inset]">
        <div className="flex items-end justify-between gap-3">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500">Registry</p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-50">Setup registry</h2>
          </div>
          <button
            type="button"
            className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-slate-300 transition hover:border-[rgba(143,255,208,0.3)] hover:text-slate-50"
            onClick={() => applyDraft(emptyDraft)}
          >
            New setup
          </button>
        </div>

        <ul aria-label="Setup registry" className="mt-5 space-y-2">
          {items.map((setup) => {
            const isSelected = setup.setupId === selectedSetupId;

            return (
              <li key={setup.id}>
                <button
                  type="button"
                  className={`w-full rounded-2xl border px-4 py-3 text-left transition ${
                    isSelected
                      ? 'border-[rgba(143,255,208,0.32)] bg-[rgba(143,255,208,0.08)]'
                      : 'border-white/10 bg-white/[0.03] hover:border-white/20'
                  }`}
                  onClick={() => applyDraft(toDraft(setup))}
                  aria-label={`Select ${setup.name} setup`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold tracking-tight text-slate-50">{setup.name}</p>
                      <p className="mt-1 truncate text-xs uppercase tracking-[0.18em] text-slate-500">
                        {setup.tradeCount ?? 0} trades
                      </p>
                    </div>
                    <div className="text-right text-xs uppercase tracking-[0.18em] text-slate-400">
                      <p>{setup.avgRR?.toFixed(2) ?? '0.00'}R</p>
                      <p className="mt-1">{setup.winRate?.toFixed(1) ?? '0.0'}%</p>
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="space-y-4 rounded-3xl border border-white/10 bg-[rgba(8,12,18,0.82)] p-5 shadow-[0_0_0_1px_rgba(143,255,208,0.04)_inset]">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500">Editor</p>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-50">
            {selectedSetup ? 'Setup details' : 'New setup draft'}
          </h2>
        </div>

        <SetupCard setup={selectedSetup} />
        <SetupStatsTable setup={selectedSetup} />

        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="block space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Setup name</span>
            <input
              aria-label="Setup name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-[rgba(15,21,32,0.92)] px-4 py-3 text-sm text-slate-100 outline-none placeholder:text-slate-500"
              placeholder="Breakout continuation"
            />
          </label>

          <label className="block space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Description</span>
            <textarea
              aria-label="Description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="min-h-28 w-full rounded-2xl border border-white/10 bg-[rgba(15,21,32,0.92)] px-4 py-3 text-sm text-slate-100 outline-none placeholder:text-slate-500"
              placeholder="Execution notes and context."
            />
          </label>

          <label className="block space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Cover image</span>
            <input
              aria-label="Cover image"
              type="text"
              value={coverImage}
              onChange={(event) => setCoverImage(event.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-[rgba(15,21,32,0.92)] px-4 py-3 text-sm text-slate-100 outline-none placeholder:text-slate-500"
              placeholder="https://"
            />
          </label>

          <button
            type="submit"
            disabled={isSaving || !onSubmit}
            className="rounded-full border border-[rgba(143,255,208,0.34)] bg-[rgba(143,255,208,0.12)] px-5 py-2.5 text-sm font-semibold uppercase tracking-[0.18em] text-emerald-100 transition disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? 'Saving...' : selectedSetup ? 'Update setup' : 'Save setup'}
          </button>
        </form>
      </section>
    </section>
  );
}
