import type { PairMarketType } from '@prisma/client';

export type SetupCatalogItem = {
  id: string;
  setupId: number | null;
  name: string;
  description?: string | null;
  coverImage?: string | null;
  tradeCount?: number;
  winRate?: number;
  avgRR?: number;
  netProfitPercent?: number;
  followPlanRate?: number;
};

export type PairCatalogItem = {
  id: string;
  pairId: number;
  symbol: string;
  marketType: PairMarketType;
  tradeCount?: number;
  winRate?: number;
  avgRR?: number;
  netProfitPercent?: number;
  followPlanRate?: number;
};
