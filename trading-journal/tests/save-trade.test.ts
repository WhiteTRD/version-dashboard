import { beforeEach, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  revalidatePath: vi.fn(),
  tradeUpdate: vi.fn(),
  tradeCreate: vi.fn(),
  setupUpsert: vi.fn(),
  mistakeUpsert: vi.fn(),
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
  setup: {
    upsert: mocks.setupUpsert,
  },
  mistake: {
    upsert: mocks.mistakeUpsert,
  },
  trade: {
    update: mocks.tradeUpdate,
    create: mocks.tradeCreate,
  },
};

import { saveTrade } from '@/app/actions/save-trade';

beforeEach(() => {
  mocks.revalidatePath.mockReset();
  mocks.tradeUpdate.mockReset();
  mocks.tradeCreate.mockReset();
  mocks.setupUpsert.mockReset();
  mocks.mistakeUpsert.mockReset();

  mocks.setupUpsert.mockResolvedValue({ id: 7, name: 'Setup#3' });
  mocks.mistakeUpsert.mockImplementation(async ({ create }: { create: { name: string } }) => ({
    id: create.name === 'A' ? 11 : 12,
    name: create.name,
  }));
  mocks.tradeUpdate.mockResolvedValue({ id: 1 });
  mocks.tradeCreate.mockResolvedValue({ id: 2 });
});

test('replaces edit-mode mistakes instead of appending stale joins', async () => {
  await saveTrade({
    id: 1,
    dateTimeIso: new Date(2026, 2, 27, 9, 30).toISOString(),
    pair: 'BTCUSDT',
    setup: 'Setup#3',
    position: 'LONG',
    riskPercent: 1,
    rrRatio: 2.2,
    followPlan: true,
    isWin: true,
    profitPercent: 1.8,
    mistakes: ['A', 'C'],
  });

  expect(mocks.tradeUpdate).toHaveBeenCalledWith(
    expect.objectContaining({
      where: { id: 1 },
      data: expect.objectContaining({
        mistakes: {
          set: [{ id: 11 }, { id: 12 }],
        },
      }),
    }),
  );
});

test('normalizes pair casing before persisting trade writes', async () => {
  await saveTrade({
    dateTimeIso: new Date(2026, 2, 27, 9, 30).toISOString(),
    pair: 'btcusdt',
    setup: '',
    position: 'LONG',
    riskPercent: 1,
    rrRatio: 2.2,
    followPlan: false,
    isWin: false,
    profitPercent: 0,
    mistakes: [],
  });

  expect(mocks.tradeCreate).toHaveBeenCalledWith(
    expect.objectContaining({
      data: expect.objectContaining({
        pair: 'BTCUSDT',
      }),
    }),
  );
});
