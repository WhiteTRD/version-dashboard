import { render } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import type { ReactNode } from 'react';

const mocks = vi.hoisted(() => ({
  listTrades: vi.fn(),
  journalPage: vi.fn(() => null),
}));

vi.mock('@/components/app-shell', () => ({
  AppShell: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

vi.mock('@/components/journal/journal-page', () => ({
  JournalPage: mocks.journalPage,
}));

vi.mock('@/lib/repositories/trades-repository', () => ({
  listTrades: mocks.listTrades,
}));

import JournalRoutePage from '@/app/journal/page';

beforeEach(() => {
  mocks.listTrades.mockReset();
  mocks.journalPage.mockReset();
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

test('parses search params and forwards journal artifact route state to JournalPage', async () => {
  const page = await JournalRoutePage({ searchParams: { tradeId: '115', createTrade: '1' } });
  render(page);

  expect(mocks.listTrades).toHaveBeenCalledTimes(1);
  expect(mocks.journalPage).toHaveBeenCalledTimes(1);
  expect(mocks.journalPage.mock.calls[0][0]).toEqual(
    expect.objectContaining({
      artifactRoute: {
        tradeId: 115,
        createTrade: true,
        setupId: null,
        createSetup: false,
        pairId: null,
        createPair: false,
      },
    }),
  );
});
