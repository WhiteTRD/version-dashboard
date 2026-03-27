'use client';

import { lazy, Suspense, useEffect, useMemo, useState } from 'react';

import { saveArtifact } from '@/app/actions/save-artifact';
import type { JournalTrade } from '@/components/journal/journal-page';
import type { ArtifactBlock } from '@/lib/validation/artifact-schema';

type TradesTableProps = {
  trades: JournalTrade[];
};

const columns = ['Trade', 'Date & Time', 'Pair', 'Setup', 'Position', 'Risk, %', 'RR ratio', 'Follow plan', 'Win', 'Profit, %', 'Mistakes'];

type SortKey = 'id' | 'dateTimeIso' | 'pair' | 'setup' | 'position' | 'riskPercent' | 'rrRatio' | 'followPlan' | 'isWin' | 'profitPercent' | 'mistakes';

type SortState = {
  key: SortKey;
  direction: 'asc' | 'desc';
};

const columnSortMap: Record<string, SortKey | null> = {
  Trade: 'id',
  'Date & Time': 'dateTimeIso',
  Pair: 'pair',
  Setup: 'setup',
  Position: 'position',
  'Risk, %': 'riskPercent',
  'RR ratio': 'rrRatio',
  'Follow plan': 'followPlan',
  Win: 'isWin',
  'Profit, %': 'profitPercent',
  Mistakes: 'mistakes',
};

const LazyTradeArtifactSheet = lazy(async () => {
  const module = await import('@/components/artifact/trade-artifact-sheet');
  return { default: module.TradeArtifactSheet };
});

function compareValues(a: JournalTrade, b: JournalTrade, key: SortKey) {
  if (key === 'id') {
    return a.id - b.id;
  }

  if (key === 'position') {
    return a.position === b.position ? 0 : a.position === 'LONG' ? -1 : 1;
  }

  if (key === 'followPlan' || key === 'isWin') {
    return Number(a[key]) - Number(b[key]);
  }

  if (key === 'mistakes') {
    return a.mistakes.length - b.mistakes.length;
  }

  if (key === 'dateTimeIso') {
    return new Date(a.dateTimeIso).getTime() - new Date(b.dateTimeIso).getTime();
  }

  if (typeof a[key] === 'number' && typeof b[key] === 'number') {
    return a[key] - b[key];
  }

  return String(a[key]).localeCompare(String(b[key]));
}

export function TradesTable({ trades }: TradesTableProps) {
  const [sortState, setSortState] = useState<SortState>({ key: 'dateTimeIso', direction: 'desc' });
  const [artifactBlocksByTrade, setArtifactBlocksByTrade] = useState<Record<number, ArtifactBlock[]>>(() =>
    Object.fromEntries(trades.map((trade) => [trade.id, trade.artifactBlocks])),
  );
  const [activeTradeId, setActiveTradeId] = useState<number | null>(null);

  useEffect(() => {
    setArtifactBlocksByTrade(Object.fromEntries(trades.map((trade) => [trade.id, trade.artifactBlocks])));
  }, [trades]);

  const sortedTrades = useMemo(() => {
    return [...trades].sort((left, right) => {
      const comparison = compareValues(left, right, sortState.key);
      return sortState.direction === 'asc' ? comparison : -comparison;
    });
  }, [sortState.direction, sortState.key, trades]);

  function handleSort(column: string) {
    const sortKey = columnSortMap[column];

    if (!sortKey) {
      return;
    }

    setSortState((current) => {
      if (current.key === sortKey) {
        return { key: sortKey, direction: current.direction === 'asc' ? 'desc' : 'asc' };
      }

      return { key: sortKey, direction: sortKey === 'dateTimeIso' ? 'desc' : 'asc' };
    });
  }

  function formatTradeDateTime(dateTimeIso: string) {
    return new Intl.DateTimeFormat('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'UTC',
    }).format(new Date(dateTimeIso));
  }

  const activeTrade = trades.find((trade) => trade.id === activeTradeId);
  const activeBlocks = activeTrade ? artifactBlocksByTrade[activeTrade.id] ?? activeTrade.artifactBlocks : [];

  const handleSaveArtifact = async (tradeId: number, blocks: ArtifactBlock[]) => {
    await saveArtifact({ tradeId, blocks });
    setArtifactBlocksByTrade((current) => ({
      ...current,
      [tradeId]: blocks,
    }));
  };

  const openArtifactForTrade = (tradeId: number) => {
    setActiveTradeId(tradeId);
  };

  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-[1100px] w-full border-collapse text-left">
            <thead className="border-b border-slate-200 bg-slate-50/80">
              <tr>
                {columns.map((column) => (
                  <th
                    key={column}
                    className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500"
                    aria-sort={
                      columnSortMap[column] && sortState.key === columnSortMap[column]
                        ? sortState.direction === 'asc'
                          ? 'ascending'
                          : 'descending'
                        : undefined
                    }
                  >
                    {columnSortMap[column] ? (
                      <button
                        type="button"
                        onClick={() => handleSort(column)}
                        className="inline-flex items-center gap-1 rounded-md px-1 py-0.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300 focus-visible:ring-offset-1"
                      >
                        <span>{column}</span>
                        <span aria-hidden="true" className="text-[10px] leading-none">
                          {sortState.key === columnSortMap[column] ? (sortState.direction === 'asc' ? '↑' : '↓') : '↕'}
                        </span>
                      </button>
                    ) : (
                      column
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {trades.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="px-4 py-10 text-sm text-slate-500">
                    No trades yet. Use + New Trade to add your first journal entry.
                  </td>
                </tr>
              ) : (
                sortedTrades.map((trade) => (
                  <tr
                    key={trade.id}
                    tabIndex={0}
                    className="cursor-pointer border-b border-slate-100 transition hover:bg-slate-50 focus-visible:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-slate-300"
                    onClick={() => openArtifactForTrade(trade.id)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        openArtifactForTrade(trade.id);
                      }
                    }}
                  >
                    <td className="px-4 py-4 text-sm font-medium text-slate-950">
                      <div className="flex flex-col items-start gap-1">
                        <span>{trade.id}</span>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            openArtifactForTrade(trade.id);
                          }}
                          aria-label={`Open artifact for trade ${trade.id}`}
                          className="rounded-full border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300 focus-visible:ring-offset-1"
                        >
                          Artifact
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-600">{formatTradeDateTime(trade.dateTimeIso)}</td>
                    <td className="px-4 py-4 text-sm text-slate-600">{trade.pair}</td>
                    <td className="px-4 py-4 text-sm text-slate-600">{trade.setup}</td>
                    <td className="px-4 py-4 text-sm text-slate-600">{trade.position}</td>
                    <td className="px-4 py-4 text-sm text-slate-600">{trade.riskPercent}%</td>
                    <td className="px-4 py-4 text-sm text-slate-600">{trade.rrRatio}</td>
                    <td className="px-4 py-4 text-sm text-slate-600">{trade.followPlan ? 'Yes' : 'No'}</td>
                    <td className="px-4 py-4 text-sm text-slate-600">{trade.isWin ? 'Yes' : 'No'}</td>
                    <td className="px-4 py-4 text-sm text-slate-600">{trade.profitPercent}%</td>
                    <td className="px-4 py-4 text-sm text-slate-600">
                      {trade.mistakes.length > 0 ? trade.mistakes.join(', ') : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      {activeTrade ? (
        <Suspense fallback={null}>
          <LazyTradeArtifactSheet
            open
            trade={{
              id: activeTrade.id,
              pair: activeTrade.pair,
              profitPercent: activeTrade.profitPercent,
              dateTime: activeTrade.dateTimeIso,
            }}
            blocks={activeBlocks}
            onOpenChange={(next) => {
              if (!next) {
                setActiveTradeId(null);
              }
            }}
            onSave={(blocks) => handleSaveArtifact(activeTrade.id, blocks)}
          />
        </Suspense>
      ) : null}
    </>
  );
}
