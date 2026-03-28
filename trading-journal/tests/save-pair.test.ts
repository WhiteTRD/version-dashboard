import { beforeEach, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  revalidatePath: vi.fn(),
  pairCreate: vi.fn(),
  pairUpdate: vi.fn(),
}));

vi.mock('next/cache', () => ({
  revalidatePath: mocks.revalidatePath,
}));

vi.mock('@/lib/db', () => ({
  db: {
    pair: {
      create: mocks.pairCreate,
      update: mocks.pairUpdate,
    },
  },
}));

import { savePair } from '@/app/actions/save-pair';

beforeEach(() => {
  mocks.revalidatePath.mockReset();
  mocks.pairCreate.mockReset();
  mocks.pairUpdate.mockReset();

  mocks.pairCreate.mockResolvedValue({ id: 2, symbol: 'EURUSD', marketType: 'FX' });
  mocks.pairUpdate.mockResolvedValue({ id: 7, symbol: 'BTCUSDT', marketType: 'CRYPTO' });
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

  expect(mocks.pairUpdate).toHaveBeenCalledWith({
    where: { id: 7 },
    data: {
      symbol: 'BTCUSDT',
      marketType: 'CRYPTO',
    },
  });
  expect(mocks.revalidatePath).toHaveBeenCalledWith('/pairs');
});
