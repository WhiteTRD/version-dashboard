import { beforeEach, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  revalidatePath: vi.fn(),
  artifactUpsert: vi.fn(),
  blockDeleteMany: vi.fn(),
  blockCreateMany: vi.fn(),
  artifactFindUniqueOrThrow: vi.fn(),
}));

vi.mock('next/cache', () => ({
  revalidatePath: mocks.revalidatePath,
}));

vi.mock('@/lib/db', () => ({
  db: {
    $transaction: async (callback: (tx: typeof txMock) => Promise<unknown>) => callback(txMock),
  },
}));

const txMock = {
  tradeArtifact: {
    upsert: mocks.artifactUpsert,
    findUniqueOrThrow: mocks.artifactFindUniqueOrThrow,
  },
  tradeArtifactBlock: {
    deleteMany: mocks.blockDeleteMany,
    createMany: mocks.blockCreateMany,
  },
};

import { saveArtifact } from '@/app/actions/save-artifact';

beforeEach(() => {
  mocks.revalidatePath.mockReset();
  mocks.artifactUpsert.mockReset();
  mocks.blockDeleteMany.mockReset();
  mocks.blockCreateMany.mockReset();
  mocks.artifactFindUniqueOrThrow.mockReset();

  mocks.artifactUpsert.mockResolvedValue({ id: 21, tradeId: 115 });
  mocks.blockDeleteMany.mockResolvedValue({ count: 2 });
  mocks.blockCreateMany.mockResolvedValue({ count: 2 });
  mocks.artifactFindUniqueOrThrow.mockResolvedValue({
    id: 21,
    tradeId: 115,
    blocks: [],
  });
});

test('replaces block list atomically and writes sort order', async () => {
  await saveArtifact({
    tradeId: 115,
    blocks: [
      { id: 'a', type: 'timeframe', payload: { label: 'HTF' } },
      { id: 'b', type: 'checklist', payload: { items: [{ id: 'x', text: 'Wait for sweep', checked: false }] } },
    ],
  });

  expect(mocks.artifactUpsert).toHaveBeenCalledWith({
    where: { tradeId: 115 },
    create: { tradeId: 115 },
    update: {},
  });
  expect(mocks.blockDeleteMany).toHaveBeenCalledWith({ where: { artifactId: 21 } });
  expect(mocks.blockCreateMany).toHaveBeenCalledWith({
    data: [
      { artifactId: 21, type: 'timeframe', payload: { label: 'HTF' }, sortOrder: 0 },
      {
        artifactId: 21,
        type: 'checklist',
        payload: { items: [{ id: 'x', text: 'Wait for sweep', checked: false }] },
        sortOrder: 1,
      },
    ],
  });
  expect(mocks.revalidatePath).toHaveBeenCalledWith('/journal');
});

test('returns user-safe validation error messages', async () => {
  await expect(
    saveArtifact({
      tradeId: 115,
      blocks: [{ id: 'invalid', type: 'unknown', payload: {} }],
    }),
  ).rejects.toThrow('Unable to save trade artifact. Please review block content.');
});
