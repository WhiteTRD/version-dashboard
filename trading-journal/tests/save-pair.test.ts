import { beforeEach, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  revalidatePath: vi.fn(),
  transaction: vi.fn(),
  pairCreate: vi.fn(),
  pairUpdate: vi.fn(),
  pairFindUniqueOrThrow: vi.fn(),
  executeRaw: vi.fn(),
}));

vi.mock('next/cache', () => ({
  revalidatePath: mocks.revalidatePath,
}));

vi.mock('@/lib/db', () => ({
  db: {
    $transaction: mocks.transaction,
    pair: {
      create: mocks.pairCreate,
    },
  },
}));

import { savePair } from '@/app/actions/save-pair';

beforeEach(() => {
  mocks.revalidatePath.mockReset();
  mocks.transaction.mockReset();
  mocks.pairCreate.mockReset();
  mocks.pairUpdate.mockReset();
  mocks.pairFindUniqueOrThrow.mockReset();
  mocks.executeRaw.mockReset();

  mocks.pairCreate.mockResolvedValue({ id: 2, symbol: 'EURUSD', marketType: 'FX' });
  mocks.pairUpdate.mockResolvedValue({ id: 7, symbol: 'BTCUSDT', marketType: 'CRYPTO' });
  mocks.pairFindUniqueOrThrow.mockResolvedValue({ symbol: ' ethusdt ' });
  mocks.executeRaw.mockResolvedValue(3);
  mocks.transaction.mockImplementation(async (callback: (tx: unknown) => Promise<unknown>) =>
    callback({
      $executeRaw: mocks.executeRaw,
      pair: {
        findUniqueOrThrow: mocks.pairFindUniqueOrThrow,
        update: mocks.pairUpdate,
      },
    }),
  );
});

test('creates a pair with an uppercase symbol and market type', async () => {
  await savePair({
    symbol: 'eurusd',
    marketType: 'FX',
  });

  expect(mocks.pairCreate).toHaveBeenCalledWith({
    data: {
      symbol: 'EURUSD',
      marketType: 'FX',
    },
  });
  expect(mocks.revalidatePath).toHaveBeenCalledWith('/pairs');
});

test('updates a pair with market type', async () => {
  await savePair({
    id: 7,
    symbol: 'btcusdt',
    marketType: 'CRYPTO',
  });

  expect(mocks.pairFindUniqueOrThrow).toHaveBeenCalledWith({
    where: { id: 7 },
    select: {
      symbol: true,
    },
  });
  expect(mocks.pairUpdate).toHaveBeenCalledWith({
    where: { id: 7 },
    data: {
      symbol: 'BTCUSDT',
      marketType: 'CRYPTO',
    },
  });
  expect(mocks.executeRaw).toHaveBeenCalledTimes(1);
  expect(mocks.executeRaw.mock.calls[0]?.[1]).toBe('BTCUSDT');
  expect(mocks.executeRaw.mock.calls[0]?.[2]).toBe('ETHUSDT');
  expect(mocks.revalidatePath).toHaveBeenCalledWith('/pairs');
});
