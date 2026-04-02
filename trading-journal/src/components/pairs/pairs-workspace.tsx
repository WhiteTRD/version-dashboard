'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { PairArtifactDialog, type PairSubmission } from '@/components/pairs/pair-artifact-dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { ArtifactRouteState } from '@/lib/artifact-route';
import { nextArtifactSearch } from '@/lib/artifact-route';
import type { PairCatalogItem } from '@/lib/catalog-types';

type PairsWorkspaceProps = {
  pairs: PairCatalogItem[];
  onSubmit: (values: PairSubmission) => Promise<unknown> | unknown;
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

const sortPairs = (pairs: PairCatalogItem[]) =>
  [...pairs].sort((left, right) => left.symbol.localeCompare(right.symbol));

export function PairsWorkspace({ pairs, onSubmit, artifactRoute = emptyArtifactRoute }: PairsWorkspaceProps) {
  const [items, setItems] = useState(() => sortPairs(pairs));
  const [query, setQuery] = useState('');
  const createArtifactDismissedRef = useRef(false);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    setItems(sortPairs(pairs));
  }, [pairs]);

  useEffect(() => {
    if (artifactRoute.createPair) {
      createArtifactDismissedRef.current = false;
    }
  }, [artifactRoute.createPair]);

  const pushArtifactRoute = (patch: Partial<Record<keyof ArtifactRouteState, string | number | boolean | null>>) => {
    const nextSearch = nextArtifactSearch(new URLSearchParams(searchParams.toString()), patch);
    router.push(nextSearch ? `${pathname}?${nextSearch}` : pathname);
  };

  const visibleItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return items;
    }

    return items.filter((pair) => `${pair.symbol} ${pair.marketType}`.toLowerCase().includes(normalizedQuery));
  }, [items, query]);

  const selectedPair = artifactRoute.createPair
    ? null
    : artifactRoute.pairId === null
      ? null
      : items.find((pair) => pair.pairId === artifactRoute.pairId) ?? null;

  const handleSavePair = async (input: PairSubmission) => {
    const savedPair = await onSubmit(input);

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
      const savedPairRecord = savedPair as {
        id: number;
        symbol: string;
        marketType: 'FX' | 'CRYPTO';
      };
      const existingPair = items.find((pair) => pair.pairId === savedPairRecord.id);
      const nextPair: PairCatalogItem = {
        id: String(savedPairRecord.id),
        pairId: savedPairRecord.id,
        symbol: savedPairRecord.symbol,
        marketType: savedPairRecord.marketType,
        tradeCount: existingPair?.tradeCount ?? 0,
        winRate: existingPair?.winRate ?? 0,
        avgRR: existingPair?.avgRR ?? 0,
        netProfitPercent: existingPair?.netProfitPercent ?? 0,
        followPlanRate: existingPair?.followPlanRate ?? 0,
      };

      setItems((current) => {
        const remaining = current.filter((pair) => pair.pairId !== nextPair.pairId);
        return sortPairs([...remaining, nextPair]);
      });

      if (artifactRoute.createPair && !createArtifactDismissedRef.current) {
        pushArtifactRoute({
          createPair: false,
          pairId: nextPair.pairId,
        });
      }
    }

    return savedPair;
  };

  return (
    <section className="space-y-4">
      <section
        aria-label="Pairs registry"
        className="rounded-3xl border border-border/70 bg-background/70 p-5 shadow-[0_0_0_1px_hsl(var(--foreground)/0.04)_inset]"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-muted-foreground">Registry</p>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">Pairs registry</h2>
            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
              Artifact-first universe of FX and crypto instruments used by the blotter and analytics views.
            </p>
          </div>
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={artifactRoute.createPair ? 'true' : 'false'}
            className="rounded-full border border-border/70 bg-muted/50 px-4 py-2 text-sm font-semibold text-foreground transition hover:bg-muted"
            onClick={() =>
              pushArtifactRoute({
                pairId: null,
                createPair: true,
              })
            }
          >
            New pair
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
              placeholder="Find an instrument"
            />
          </label>
          <div className="rounded-full border border-border/70 bg-background/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            {visibleItems.length} visible
          </div>
        </div>

        <div className="mt-5 overflow-hidden rounded-2xl border border-border/70 bg-background/70">
          <Table aria-label="Pairs registry" className="table-fixed border-separate border-spacing-0 [&_tr:not(:last-child)_td]:border-b [&_tr:not(:last-child)_th]:border-b">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="h-12 border-b border-border/70 bg-muted/40 px-4 text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                  Pair
                </TableHead>
                <TableHead className="h-12 border-b border-border/70 bg-muted/40 px-4 text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                  Market
                </TableHead>
                <TableHead className="h-12 border-b border-border/70 bg-muted/40 px-4 text-right text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                  Performance
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleItems.length ? (
                visibleItems.map((pair) => {
                  const isActive = pair.pairId === artifactRoute.pairId;
                  const badgeLabel = pair.marketType === 'FX' ? 'FX' : 'Crypto';

                  return (
                    <TableRow key={pair.id} data-state={isActive ? 'selected' : undefined} className="border-0 bg-transparent hover:bg-muted/30">
                      <TableCell className="px-4 py-3 align-top">
                        <button
                          type="button"
                          aria-haspopup="dialog"
                          aria-label={`Open ${pair.symbol} pair`}
                          className="space-y-1 text-left"
                          onClick={() =>
                            pushArtifactRoute({
                              createPair: false,
                              pairId: pair.pairId,
                            })
                          }
                        >
                          <span className="block text-sm font-semibold uppercase tracking-[0.16em] text-foreground">{pair.symbol}</span>
                          <span className="block text-xs uppercase tracking-[0.18em] text-muted-foreground">
                            {pair.tradeCount ?? 0} linked trades
                          </span>
                        </button>
                      </TableCell>
                      <TableCell className="px-4 py-3 align-top">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] ${
                            pair.marketType === 'FX'
                              ? 'border-sky-500/30 bg-sky-500/10 text-sky-100'
                              : 'border-amber-300/30 bg-amber-300/10 text-amber-100'
                          }`}
                        >
                          {badgeLabel}
                        </span>
                      </TableCell>
                      <TableCell className="px-4 py-3 text-right align-top">
                        <div className="space-y-1 text-xs uppercase tracking-[0.18em] text-muted-foreground">
                          <p>{pair.avgRR?.toFixed(2) ?? '0.00'}R avg RR</p>
                          <p>{pair.winRate?.toFixed(1) ?? '0.0'}% win rate</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow className="border-0 hover:bg-transparent">
                  <TableCell colSpan={3} className="px-4 py-10 text-center text-sm text-muted-foreground">
                    No pairs match the current search.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </section>

      {artifactRoute.createPair || selectedPair ? (
        <PairArtifactDialog
          open
          mode={artifactRoute.createPair ? 'create' : 'edit'}
          pair={selectedPair}
          onSubmit={handleSavePair}
          onOpenChange={(next) => {
            if (!next) {
              if (artifactRoute.createPair) {
                createArtifactDismissedRef.current = true;
              }
              pushArtifactRoute(
                artifactRoute.createPair
                  ? { createPair: false }
                  : { pairId: null },
              );
            }
          }}
        />
      ) : null}
    </section>
  );
}
