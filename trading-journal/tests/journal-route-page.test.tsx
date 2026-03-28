import { render, screen } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  listTrades: vi.fn(),
}));

vi.mock('@/lib/repositories/trades-repository', () => ({
  listTrades: mocks.listTrades,
}));

import JournalRoutePage from '@/app/journal/page';

beforeEach(() => {
  mocks.listTrades.mockReset();
  mocks.listTrades.mockResolvedValue([
    {
      id: 115,
      dateTime: new Date('2025-01-09T09:30:00Z'),
      pair: 'BTCUSDT',
      position: 'LONG',
      riskPercent: 1,
      rrRatio: -1,
      followPlan: false,
      isWin: false,
      profitPercent: -1,
      setup: { name: 'Setup#3' },
      mistakes: [{ name: 'Lost of context' }],
      artifact: {
        id: 20,
        blocks: [{ id: 1, type: 'timeframe', payload: { label: 'HTF' }, sortOrder: 0 }],
      },
    },
  ]);
});

test('loads journal data from the repository and exposes artifact open affordance', async () => {
  const page = await JournalRoutePage();
  render(page);

  expect(mocks.listTrades).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('region', { name: /journal workspace/i })).toHaveClass(
    'grid',
    'lg:grid-cols-[minmax(0,1.55fr)_minmax(340px,0.95fr)]',
  );
  expect(screen.getByRole('region', { name: /command bar/i })).toBeInTheDocument();
  expect(screen.getByRole('region', { name: /command bar/i })).toHaveClass('sticky', 'top-4', 'z-20');
  expect(screen.getByRole('region', { name: /trade blotter/i })).toBeInTheDocument();
  expect(screen.getByRole('region', { name: /trade inspector/i })).toBeInTheDocument();
  expect(screen.getByText('BTCUSDT')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /open artifact for trade 115/i })).toBeInTheDocument();
});
