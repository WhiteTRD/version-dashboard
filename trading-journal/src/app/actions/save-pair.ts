'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { createPair, updatePair } from '@/lib/repositories/catalogs-repository';

const pairMarketTypeSchema = z.enum(['FX', 'CRYPTO']);

const pairSubmissionSchema = z.object({
  id: z.number().int().positive().optional(),
  symbol: z.string().trim().min(1),
  marketType: pairMarketTypeSchema,
});

export async function savePair(input: unknown) {
  const pair = pairSubmissionSchema.parse(input);
  const symbol = pair.symbol.trim().toUpperCase();

  const savedPair = pair.id
    ? await updatePair(pair.id, {
        symbol,
        marketType: pair.marketType,
      })
    : await createPair({
        symbol,
        marketType: pair.marketType,
      });

  revalidatePath('/pairs');

  return savedPair;
}
