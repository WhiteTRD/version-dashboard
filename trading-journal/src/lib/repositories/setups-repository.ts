import { db } from '@/lib/db';

export async function listSetups() {
  return db.setup.findMany({
    orderBy: { name: 'asc' },
  });
}

export async function createSetup(input: {
  name: string;
  description?: string | null;
  coverImage?: string | null;
}) {
  return db.setup.create({
    data: {
      name: input.name,
      description: input.description ?? null,
      coverImage: input.coverImage ?? null,
    },
  });
}
