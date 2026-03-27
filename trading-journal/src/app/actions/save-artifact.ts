'use server';

import type { Prisma } from '@prisma/client';
import { revalidatePath } from 'next/cache';
import { ZodError } from 'zod';

import { db } from '@/lib/db';
import {
  normalizeArtifactBlocks,
  saveArtifactSchema,
  toUserSafeArtifactError,
  type ArtifactBlock,
  type SaveArtifactInput,
} from '@/lib/validation/artifact-schema';

export async function saveArtifact(input: unknown) {
  let payload: SaveArtifactInput;

  try {
    payload = saveArtifactSchema.parse(input);
  } catch (error) {
    if (error instanceof ZodError) {
      throw toUserSafeArtifactError();
    }

    throw error;
  }

  const normalizedBlocks = normalizeArtifactBlocks(payload.blocks as ArtifactBlock[]);

  const savedArtifact = await db.$transaction(async (tx) => {
    const artifact = await tx.tradeArtifact.upsert({
      where: {
        tradeId: payload.tradeId,
      },
      create: {
        tradeId: payload.tradeId,
      },
      update: {},
    });

    await tx.tradeArtifactBlock.deleteMany({
      where: {
        artifactId: artifact.id,
      },
    });

    if (normalizedBlocks.length > 0) {
      await tx.tradeArtifactBlock.createMany({
        data: normalizedBlocks.map((block, sortOrder) => ({
          artifactId: artifact.id,
          type: block.type,
          payload: block.payload as Prisma.InputJsonValue,
          sortOrder,
        })),
      });
    }

    return tx.tradeArtifact.findUniqueOrThrow({
      where: {
        id: artifact.id,
      },
      include: {
        blocks: {
          orderBy: {
            sortOrder: 'asc',
          },
        },
      },
    });
  });

  revalidatePath('/journal');

  return savedArtifact;
}
