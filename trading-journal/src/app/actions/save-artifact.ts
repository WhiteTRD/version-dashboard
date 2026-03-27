'use server';

import type { Prisma } from '@prisma/client';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { db } from '@/lib/db';

const checklistItemSchema = z.object({
  id: z.string().trim().min(1),
  text: z.string().trim().min(1),
  checked: z.boolean(),
});

const galleryImageSchema = z.object({
  id: z.string().trim().min(1),
  src: z.string().trim().min(1),
  alt: z.string().trim().optional(),
  caption: z.string().trim().optional(),
});

const artifactBlockSchema = z.discriminatedUnion('type', [
  z.object({
    id: z.string().trim().min(1),
    type: z.literal('timeframe'),
    payload: z.object({
      label: z.string().trim().min(1),
    }),
  }),
  z.object({
    id: z.string().trim().min(1),
    type: z.literal('text'),
    payload: z.object({
      content: z.string().trim().min(1),
    }),
  }),
  z.object({
    id: z.string().trim().min(1),
    type: z.literal('checklist'),
    payload: z.object({
      items: z.array(checklistItemSchema),
    }),
  }),
  z.object({
    id: z.string().trim().min(1),
    type: z.literal('callout'),
    payload: z.object({
      tone: z.enum(['info', 'success', 'warning', 'danger']),
      content: z.string().trim().min(1),
    }),
  }),
  z.object({
    id: z.string().trim().min(1),
    type: z.literal('divider'),
    payload: z.object({
      label: z.string().trim().optional(),
    }),
  }),
  z.object({
    id: z.string().trim().min(1),
    type: z.literal('image'),
    payload: z.object({
      src: z.string().trim().min(1),
      alt: z.string().trim().optional(),
      caption: z.string().trim().optional(),
    }),
  }),
  z.object({
    id: z.string().trim().min(1),
    type: z.literal('gallery'),
    payload: z.object({
      columns: z.union([z.literal(2), z.literal(3)]).optional(),
      images: z.array(galleryImageSchema),
    }),
  }),
]);

const saveArtifactSchema = z.object({
  tradeId: z.number().int().positive(),
  blocks: z.array(artifactBlockSchema).max(300),
});

export type ArtifactBlockInput = z.infer<typeof artifactBlockSchema>;
export type SaveArtifactInput = z.infer<typeof saveArtifactSchema>;

export async function saveArtifact(input: unknown) {
  const payload = saveArtifactSchema.parse(input);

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

    if (payload.blocks.length > 0) {
      await tx.tradeArtifactBlock.createMany({
        data: payload.blocks.map((block, sortOrder) => ({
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
