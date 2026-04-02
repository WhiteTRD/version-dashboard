'use client';

import { lazy, Suspense, useEffect, useMemo, useState } from 'react';

import { saveArtifact } from '@/app/actions/save-artifact';
import { saveTrade } from '@/app/actions/save-trade';
import { FilterBar } from '@/components/journal/filter-bar';
import { QuickStatsStrip } from '@/components/journal/quick-stats-strip';
import { TradeInspector } from '@/components/journal/trade-inspector';
import { TradeFormDialog } from '@/components/journal/trade-form-dialog';
import { TradesTable } from '@/components/journal/trades-table';
import type { ArtifactRouteState } from '@/lib/artifact-route';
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

const LazyTradeArtifactSheet = lazy(async () => {
  const module = await import('@/components/artifact/trade-artifact-sheet');
  return { default: module.TradeArtifactSheet };
});

const tradeEntryPanelId = 'journal-trade-entry-panel';

export function JournalPage({ trades, stats }: JournalPageProps) {
  const [selectedTradeId, setSelectedTradeId] = useState<number | null>(null);
  const [artifactTradeId, setArtifactTradeId] = useState<number | null>(null);
  const [isTradeEntryOpen, setIsTradeEntryOpen] = useState(false);
  const [artifactBlocksByTrade, setArtifactBlocksByTrade] = useState<Record<number, ArtifactBlock[]>>(() =>
    Object.fromEntries(trades.map((trade) => [trade.id, trade.artifactBlocks])),
  );

  useEffect(() => {
    setArtifactBlocksByTrade(Object.fromEntries(trades.map((trade) => [trade.id, trade.artifactBlocks])));
  }, [trades]);

  useEffect(() => {
    if (selectedTradeId !== null && !trades.some((trade) => trade.id === selectedTradeId)) {
      setSelectedTradeId(null);
    }

    if (artifactTradeId !== null && !trades.some((trade) => trade.id === artifactTradeId)) {
      setArtifactTradeId(null);
    }
  }, [artifactTradeId, selectedTradeId, trades]);

  const selectedTrade = useMemo(
    () => trades.find((trade) => trade.id === selectedTradeId) ?? null,
    [selectedTradeId, trades],
  );
  const artifactTrade = useMemo(
    () => trades.find((trade) => trade.id === artifactTradeId) ?? null,
    [artifactTradeId, trades],
  );
  const selectedArtifactBlockCount = selectedTrade
    ? (artifactBlocksByTrade[selectedTrade.id] ?? selectedTrade.artifactBlocks).length
    : 0;
  const artifactBlocks = artifactTrade ? artifactBlocksByTrade[artifactTrade.id] ?? artifactTrade.artifactBlocks : [];

  const handleSelectTrade = (tradeId: number) => {
    setSelectedTradeId(tradeId);
  };

  const handleOpenArtifact = (tradeId: number) => {
    setSelectedTradeId(tradeId);
    setArtifactTradeId(tradeId);
  };

  const handleSaveArtifact = async (tradeId: number, blocks: ArtifactBlock[]) => {
    await saveArtifact({ tradeId, blocks });
    setArtifactBlocksByTrade((current) => ({
      ...current,
      [tradeId]: blocks,
    }));
  };

  return (
    <section
      aria-label="Journal workspace"
      className="grid gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(340px,0.95fr)]"
    >
      <header className="lg:col-span-2 flex flex-wrap items-end justify-between gap-4 rounded-3xl border border-emerald-400/10 bg-[rgba(8,12,18,0.78)] p-5 shadow-[0_0_0_1px_rgba(143,255,208,0.04)_inset]">
        <div className="space-y-2">
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-400">Journal</p>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-50">Trade blotter workspace</h1>
          <p className="max-w-2xl text-sm leading-6 text-slate-400">
            Command bar, blotter, and inspector shell for live trade review.
          </p>
        </div>
        <div className="rounded-full border border-emerald-400/15 bg-emerald-400/8 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-200">
          Skeleton
        </div>
      </header>

      <div className="lg:col-span-2">
        <FilterBar
          onCreateTrade={() => setIsTradeEntryOpen(true)}
          isTradeEntryOpen={isTradeEntryOpen}
          tradeEntryPanelId={tradeEntryPanelId}
        />
      </div>

      {isTradeEntryOpen ? (
        <div className="lg:col-span-2">
          <TradeFormDialog
            open={isTradeEntryOpen}
            panelId={tradeEntryPanelId}
            onOpenChange={setIsTradeEntryOpen}
            onSubmit={saveTrade}
          />
        </div>
      ) : null}

      <section aria-label="Trade blotter" className="grid gap-4">
        <QuickStatsStrip stats={stats} />
        <TradesTable
          trades={trades}
          selectedTradeId={selectedTradeId}
          onSelectTrade={handleSelectTrade}
          onOpenArtifact={handleOpenArtifact}
        />
      </section>

      <TradeInspector
        trade={selectedTrade}
        artifactBlockCount={selectedArtifactBlockCount}
        onOpenReview={handleOpenArtifact}
      />

      {artifactTrade ? (
        <Suspense fallback={null}>
          <LazyTradeArtifactSheet
            open
            trade={{
              id: artifactTrade.id,
              pair: artifactTrade.pair,
              profitPercent: artifactTrade.profitPercent,
              dateTime: artifactTrade.dateTimeIso,
            }}
            blocks={artifactBlocks}
            onOpenChange={(next) => {
              if (!next) {
                setArtifactTradeId(null);
              }
            }}
            onSave={(blocks) => handleSaveArtifact(artifactTrade.id, blocks)}
          />
        </Suspense>
      ) : null}
    </section>
  );
}
