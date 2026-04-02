'use client';

import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { saveArtifact } from '@/app/actions/save-artifact';
import { saveTrade } from '@/app/actions/save-trade';
import { FilterBar } from '@/components/journal/filter-bar';
import { QuickStatsStrip } from '@/components/journal/quick-stats-strip';
import { TradesTable } from '@/components/journal/trades-table';
import { nextArtifactSearch, type ArtifactRouteState } from '@/lib/artifact-route';
import type { ArtifactBlock } from '@/lib/validation/artifact-schema';

export type JournalTrade = {
  id: number;
  dateTimeIso: string;
  pair: string;
  setup: string;
  position: 'LONG' | 'SHORT';
  riskPercent: number;
  rrRatio: number;
  followPlan: boolean;
  isWin: boolean;
  profitPercent: number;
  mistakes: string[];
  artifactBlocks: ArtifactBlock[];
};

export type JournalStats = {
  trades: number;
  winRate: number;
  avgRR: number;
  netProfit: number;
  followPlan: number;
};

type JournalPageProps = {
  trades: JournalTrade[];
  stats: JournalStats;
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

const LazyTradeArtifactSheet = lazy(async () => {
  const module = await import('@/components/artifact/trade-artifact-sheet');
  return { default: module.TradeArtifactSheet };
});

const createTradeDraft = {
  id: 'auto',
  pair: '',
  profitPercent: 0,
  dateTime: new Date(0).toISOString(),
  setup: '',
} as const;

export function JournalPage({ trades, stats, artifactRoute = emptyArtifactRoute }: JournalPageProps) {
  const [artifactBlocksByTrade, setArtifactBlocksByTrade] = useState<Record<number, ArtifactBlock[]>>(() =>
    Object.fromEntries(trades.map((trade) => [trade.id, trade.artifactBlocks])),
  );
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    setArtifactBlocksByTrade(Object.fromEntries(trades.map((trade) => [trade.id, trade.artifactBlocks])));
  }, [trades]);

  const pushArtifactRoute = (patch: Partial<Record<keyof ArtifactRouteState, string | number | boolean | null>>) => {
    const nextSearch = nextArtifactSearch(new URLSearchParams(searchParams.toString()), patch);
    router.push(nextSearch ? `${pathname}?${nextSearch}` : pathname);
  };

  const artifactTrade = useMemo(() => {
    if (artifactRoute.createTrade || artifactRoute.tradeId === null) {
      return null;
    }

    return trades.find((trade) => trade.id === artifactRoute.tradeId) ?? null;
  }, [artifactRoute.createTrade, artifactRoute.tradeId, trades]);

  const artifactBlocks = artifactTrade ? artifactBlocksByTrade[artifactTrade.id] ?? artifactTrade.artifactBlocks : [];

  const handleSaveArtifact = async (tradeId: number, blocks: ArtifactBlock[]) => {
    await saveArtifact({ tradeId, blocks });
    setArtifactBlocksByTrade((current) => ({
      ...current,
      [tradeId]: blocks,
    }));
  };

  const handleCreateTrade = async (input: Parameters<typeof saveTrade>[0]) => {
    const result = await saveTrade(input);
    router.refresh();
    return result;
  };

  return (
    <section aria-label="Journal workspace" className="grid gap-4">
      <header className="flex flex-wrap items-end justify-between gap-4 rounded-3xl border border-emerald-400/10 bg-[rgba(8,12,18,0.78)] p-5 shadow-[0_0_0_1px_rgba(143,255,208,0.04)_inset]">
        <div className="space-y-2">
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-400">Journal</p>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-50">Trade blotter workspace</h1>
          <p className="max-w-2xl text-sm leading-6 text-slate-400">
            Artifact-first blotter for opening trade dossiers and capture flows from a single registry surface.
          </p>
        </div>
        <div className="rounded-full border border-emerald-400/15 bg-emerald-400/8 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-200">
          Artifact mode
        </div>
      </header>

      <FilterBar
        onCreateTrade={() =>
          pushArtifactRoute({
            tradeId: null,
            createTrade: true,
          })
        }
        isCreateTradeOpen={artifactRoute.createTrade}
      />

      <section aria-label="Trade blotter" className="grid gap-4">
        <QuickStatsStrip stats={stats} />
        <TradesTable trades={trades} activeTradeId={artifactTrade?.id ?? null} />
      </section>

      {artifactRoute.createTrade || artifactTrade ? (
        <Suspense fallback={null}>
          <LazyTradeArtifactSheet
            open
            mode={artifactRoute.createTrade ? 'create' : 'edit'}
            trade={
              artifactRoute.createTrade
                ? createTradeDraft
                : {
                    id: artifactTrade!.id,
                    pair: artifactTrade!.pair,
                    profitPercent: artifactTrade!.profitPercent,
                    dateTime: artifactTrade!.dateTimeIso,
                    setup: artifactTrade!.setup,
                  }
            }
            blocks={artifactRoute.createTrade ? [] : artifactBlocks}
            onOpenChange={(next) => {
              if (!next) {
                pushArtifactRoute(
                  artifactRoute.createTrade
                    ? { createTrade: false }
                    : { tradeId: null },
                );
              }
            }}
            onSave={
              artifactTrade
                ? (blocks) => handleSaveArtifact(artifactTrade.id, blocks)
                : undefined
            }
            onTradeSubmit={artifactRoute.createTrade ? handleCreateTrade : undefined}
          />
        </Suspense>
      ) : null}
    </section>
  );
}
