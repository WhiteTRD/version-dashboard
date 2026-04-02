'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { SetupArtifactDialog, type SetupSubmission } from '@/components/setups/setup-artifact-dialog';
import type { ArtifactRouteState } from '@/lib/artifact-route';
import { nextArtifactSearch } from '@/lib/artifact-route';
import type { SetupCatalogItem } from '@/lib/catalog-types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

type SetupGalleryProps = {
  setups: SetupCatalogItem[];
  onSubmit?: (input: SetupSubmission) => Promise<unknown> | unknown;
  artifactRoute?: ArtifactRouteState;
};

const emptyArtifactRoute: ArtifactRouteState = {
  tradeId: null,
  createTrade: false,
  setupId: null,
  createSetup: false,
  pairId: null,
  createPair: false,
};

const sortSetups = (setups: SetupCatalogItem[]) => [...setups].sort((left, right) => left.name.localeCompare(right.name));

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

export function SetupGallery({ setups, onSubmit, artifactRoute = emptyArtifactRoute }: SetupGalleryProps) {
  const [items, setItems] = useState(() => sortSetups(setups));
  const [query, setQuery] = useState('');
  const createArtifactDismissedRef = useRef(false);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    setItems(sortSetups(setups));
  }, [setups]);

  useEffect(() => {
    if (artifactRoute.createSetup) {
      createArtifactDismissedRef.current = false;
    }
  }, [artifactRoute.createSetup]);

  const pushArtifactRoute = (patch: Partial<Record<keyof ArtifactRouteState, string | number | boolean | null>>) => {
    const nextSearch = nextArtifactSearch(new URLSearchParams(searchParams.toString()), patch);
    router.push(nextSearch ? `${pathname}?${nextSearch}` : pathname);
  };

  const visibleItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return items;
    }

    return items.filter((setup) =>
      `${setup.name} ${setup.description ?? ''}`.toLowerCase().includes(normalizedQuery),
    );
  }, [items, query]);

  const selectedSetup = artifactRoute.createSetup
    ? null
    : artifactRoute.setupId === null
      ? null
      : items.find((setup) => setup.setupId === artifactRoute.setupId) ?? null;

  const handleSaveSetup = async (input: SetupSubmission) => {
    if (!onSubmit) {
      return;
    }

    const savedSetup = await onSubmit(input);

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
      const nextSetup: SetupCatalogItem = {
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

      if (artifactRoute.createSetup && !createArtifactDismissedRef.current) {
        pushArtifactRoute({
          createSetup: false,
          setupId: nextSetup.setupId,
        });
      }
    }

    return savedSetup;
  };

  return (
    <section className="space-y-4">
      <section
        aria-label="Setup registry"
        className="rounded-3xl border border-border/70 bg-background/70 p-5 shadow-[0_0_0_1px_hsl(var(--foreground)/0.04)_inset]"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-muted-foreground">Registry</p>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">Setup registry</h2>
            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
              Artifact-first playbook catalog with search, performance context, and route-driven setup dossiers.
            </p>
          </div>
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={artifactRoute.createSetup ? 'true' : 'false'}
            className="rounded-full border border-border/70 bg-muted/50 px-4 py-2 text-sm font-semibold text-foreground transition hover:bg-muted"
            onClick={() =>
              pushArtifactRoute({
                setupId: null,
                createSetup: true,
              })
            }
          >
            New setup
          </button>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-muted/30 p-3">
          <label className="flex min-w-[16rem] flex-1 items-center gap-3 rounded-2xl border border-border/70 bg-background/80 px-4 py-3">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Search</span>
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
              placeholder="Find a setup by name or notes"
            />
          </label>
          <div className="rounded-full border border-border/70 bg-background/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            {visibleItems.length} visible
          </div>
        </div>

        <div className="mt-5 overflow-hidden rounded-2xl border border-border/70 bg-background/70">
          <Table aria-label="Setups registry" className="table-fixed border-separate border-spacing-0 [&_tr:not(:last-child)_td]:border-b [&_tr:not(:last-child)_th]:border-b">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="h-12 border-b border-border/70 bg-muted/40 px-4 text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                  Setup
                </TableHead>
                <TableHead className="h-12 border-b border-border/70 bg-muted/40 px-4 text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                  Description
                </TableHead>
                <TableHead className="h-12 border-b border-border/70 bg-muted/40 px-4 text-right text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                  Performance
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleItems.length ? (
                visibleItems.map((setup) => {
                  const isActive = setup.setupId !== null && setup.setupId === artifactRoute.setupId;

                  return (
                    <TableRow
                      key={setup.id}
                      data-state={isActive ? 'selected' : undefined}
                      className="border-0 bg-transparent hover:bg-muted/30"
                    >
                      <TableCell className="px-4 py-3 align-top">
                        <button
                          type="button"
                          aria-haspopup="dialog"
                          aria-label={`Open ${setup.name} setup`}
                          className="space-y-1 text-left"
                          onClick={() =>
                            pushArtifactRoute({
                              createSetup: false,
                              setupId: setup.setupId,
                            })
                          }
                        >
                          <span className="block text-sm font-semibold text-foreground">{setup.name}</span>
                          <span className="block text-xs uppercase tracking-[0.18em] text-muted-foreground">
                            {setup.tradeCount ?? 0} linked trades
                          </span>
                        </button>
                      </TableCell>
                      <TableCell className="px-4 py-3 align-top text-sm text-muted-foreground">
                        {setup.description?.trim() ? setup.description : 'Playbook details still pending.'}
                      </TableCell>
                      <TableCell className="px-4 py-3 text-right align-top">
                        <div className="space-y-1 text-xs uppercase tracking-[0.18em] text-muted-foreground">
                          <p>{setup.avgRR?.toFixed(2) ?? '0.00'}R avg RR</p>
                          <p>{setup.winRate?.toFixed(1) ?? '0.0'}% win rate</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow className="border-0 hover:bg-transparent">
                  <TableCell colSpan={3} className="px-4 py-10 text-center text-sm text-muted-foreground">
                    No setups match the current search.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </section>

      {artifactRoute.createSetup || selectedSetup ? (
        <SetupArtifactDialog
          open
          mode={artifactRoute.createSetup ? 'create' : 'edit'}
          setup={selectedSetup}
          onSubmit={handleSaveSetup}
          onOpenChange={(next) => {
            if (!next) {
              if (artifactRoute.createSetup) {
                createArtifactDismissedRef.current = true;
              }
              pushArtifactRoute(
                artifactRoute.createSetup
                  ? { createSetup: false }
                  : { setupId: null },
              );
            }
          }}
        />
      ) : null}
    </section>
  );
}
