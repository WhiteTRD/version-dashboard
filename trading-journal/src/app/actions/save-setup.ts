'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { createSetup, updateSetup } from '@/lib/repositories/setups-repository';

const nullableTrimmedString = z
  .string()
  .optional()
  .transform((value) => value?.trim() || null);

const setupSubmissionSchema = z.object({
  id: z.number().int().positive().optional(),
  name: z.string().trim().min(1),
  description: nullableTrimmedString,
  coverImage: nullableTrimmedString,
});

export async function saveSetup(input: unknown) {
  const setup = setupSubmissionSchema.parse(input);

  const savedSetup = setup.id
    ? await updateSetup(setup.id, {
        name: setup.name.trim(),
        description: setup.description,
        coverImage: setup.coverImage,
      })
    : await createSetup({
        name: setup.name.trim(),
        description: setup.description,
        coverImage: setup.coverImage,
      });

  revalidatePath('/setups');

  return savedSetup;
}
