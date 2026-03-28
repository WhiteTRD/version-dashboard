import { render, screen } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  listPairs: vi.fn(),
  savePair: vi.fn(),
}));

vi.mock('@/lib/repositories/catalogs-repository', () => ({
  listPairs: mocks.listPairs,
}));

vi.mock('@/app/actions/save-pair', () => ({
  savePair: mocks.savePair,
}));

import PairsRoutePage from '@/app/pairs/page';

beforeEach(() => {
  mocks.listPairs.mockReset();
  mocks.savePair.mockReset();
  mocks.listPairs.mockResolvedValue([
    { id: '7', pairId: 7, symbol: 'BTCUSDT', marketType: 'CRYPTO' },
  ]);
});

test('loads pairs from the repository and renders the terminal registry route', async () => {
  const page = await PairsRoutePage();
  render(page);

  expect(mocks.listPairs).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('heading', { level: 1, name: 'Pairs registry' })).toBeInTheDocument();
  expect(screen.getByRole('table', { name: 'Pairs registry' })).toBeInTheDocument();
  expect(screen.getByText('BTCUSDT')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Pairs' })).toHaveAttribute('href', '/pairs');
  expect(screen.getByRole('link', { name: 'Setups' })).toHaveAttribute('href', '/setups');
});
