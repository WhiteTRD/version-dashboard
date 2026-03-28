import type { PairMarketType } from '@prisma/client';

export type PairCatalogItem = {
  id: string;
  pairId: number;
  symbol: string;
  marketType: PairMarketType;
};
