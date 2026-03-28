import type { PairMarketType } from '@prisma/client';

import { db } from '@/lib/db';
import type { PairCatalogItem } from '@/lib/catalog-types';

export async function listPairs(): Promise<PairCatalogItem[]> {
  const pairs = await db.pair.findMany({
    orderBy: { symbol: 'asc' },
    select: {
      id: true,
      symbol: true,
      marketType: true,
    },
  });

  return pairs.map((pair) => ({
    id: String(pair.id),
    pairId: pair.id,
    symbol: pair.symbol,
    marketType: pair.marketType,
  }));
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
  return db.pair.update({
    where: { id },
    data: {
      symbol: input.symbol,
      marketType: input.marketType,
    },
  });
}
