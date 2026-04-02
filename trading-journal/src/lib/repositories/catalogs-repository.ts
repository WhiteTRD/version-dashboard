import type { PairMarketType } from '@prisma/client';

import { db } from '@/lib/db';
import type { PairCatalogItem } from '@/lib/catalog-types';
import { summarizePerformanceMetrics } from '@/lib/repositories/performance-metrics';

export async function listPairs(): Promise<PairCatalogItem[]> {
  const [pairs, trades] = await Promise.all([
    db.pair.findMany({
      orderBy: { symbol: 'asc' },
      select: {
        id: true,
        symbol: true,
        marketType: true,
      },
    }),
    db.trade.findMany({
      select: {
        pair: true,
        rrRatio: true,
        profitPercent: true,
        followPlan: true,
        isWin: true,
      },
    }),
  ]);

  const tradesBySymbol = new Map<string, typeof trades>();

  for (const trade of trades) {
    const pairKey = trade.pair.trim().toUpperCase();
    const currentTrades = tradesBySymbol.get(pairKey);

    if (currentTrades) {
      currentTrades.push(trade);
      continue;
    }

    tradesBySymbol.set(pairKey, [trade]);
  }

  return pairs.map((pair) => {
    const normalizedSymbol = pair.symbol.trim().toUpperCase();

    return {
      id: String(pair.id),
      pairId: pair.id,
      symbol: normalizedSymbol,
      marketType: pair.marketType,
      ...summarizePerformanceMetrics(tradesBySymbol.get(normalizedSymbol) ?? []),
    };
  });
}

export async function createPair(input: { symbol: string; marketType: PairMarketType }) {
  return db.pair.create({
    data: {
      symbol: input.symbol,
      marketType: input.marketType,
    },
  });
}

export async function updatePair(
  id: number,
  input: { symbol: string; marketType: PairMarketType },
) {
  return db.$transaction(async (tx) => {
    const existingPair = await tx.pair.findUniqueOrThrow({
      where: { id },
      select: {
        symbol: true,
      },
    });

    const updatedPair = await tx.pair.update({
      where: { id },
      data: {
        symbol: input.symbol,
        marketType: input.marketType,
      },
    });

    if (existingPair.symbol !== input.symbol) {
      await tx.$executeRaw`
        UPDATE "Trade"
        SET "pair" = ${input.symbol}
        WHERE UPPER(TRIM("pair")) = ${existingPair.symbol.trim().toUpperCase()}
      `;
    }

    return updatedPair;
  });
}
