import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  revalidatePath: vi.fn(),
  tradeCreate: vi.fn(),
  tradeUpdate: vi.fn(),
  setupUpsert: vi.fn(),
  mistakeUpsert: vi.fn(),
  push: vi.fn(),
  replace: vi.fn(),
  refresh: vi.fn(),
  search: 'createTrade=1',
}));

vi.mock('next/cache', () => ({
  revalidatePath: mocks.revalidatePath,
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mocks.push,
    replace: mocks.replace,
    refresh: mocks.refresh,
  }),
  usePathname: () => '/journal',
  useSearchParams: () => new URLSearchParams(mocks.search),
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
    create: mocks.tradeCreate,
    update: mocks.tradeUpdate,
  },
};

import { JournalPage } from '@/components/journal/journal-page';

const createTradeRoute = {
  tradeId: null,
  createTrade: true,
  setupId: null,
  createSetup: false,
  pairId: null,
  createPair: false,
} as const;

beforeEach(() => {
  mocks.revalidatePath.mockReset();
  mocks.tradeCreate.mockReset();
  mocks.tradeUpdate.mockReset();
  mocks.setupUpsert.mockReset();
  mocks.mistakeUpsert.mockReset();
  mocks.push.mockReset();
  mocks.replace.mockReset();
  mocks.refresh.mockReset();
  mocks.search = 'createTrade=1';

  mocks.tradeCreate.mockResolvedValue({ id: 1 });
  mocks.tradeUpdate.mockResolvedValue({ id: 1 });
  mocks.setupUpsert.mockResolvedValue({ id: 7, name: 'Setup#3' });
  mocks.mistakeUpsert.mockResolvedValue({ id: 11, name: 'Mistake#1' });
});

test('create artifact submit payload matches the server action contract end to end', async () => {
  const user = userEvent.setup();

  render(
    <JournalPage
      trades={[]}
      stats={{ trades: 0, winRate: 0, avgRR: 0, netProfit: 0, followPlan: 0 }}
      artifactRoute={createTradeRoute}
    />,
  );

  expect(await screen.findByRole('dialog', { name: /new trade/i }, { timeout: 3_000 })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: 'Overview' })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: 'Evidence' })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: 'Review' })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: 'Related' })).toBeInTheDocument();
  expect(screen.queryByRole('region', { name: /quick trade entry/i })).not.toBeInTheDocument();

  await user.type(screen.getByLabelText('Date & Time'), '2026-03-27 09:30');
  await user.type(screen.getByLabelText('Pair'), 'BTCUSDT');
  await user.click(screen.getByLabelText('Long'));
  await user.type(screen.getByLabelText('Risk, %'), '1');
  await user.type(screen.getByLabelText('RR ratio'), '2.2');
  await user.click(screen.getByRole('button', { name: /save trade/i }));

  await waitFor(() => expect(mocks.tradeCreate).toHaveBeenCalled());
  expect(mocks.tradeCreate).toHaveBeenCalledWith(
    expect.objectContaining({
      data: expect.objectContaining({
        dateTime: new Date(2026, 2, 27, 9, 30),
        pair: 'BTCUSDT',
        riskPercent: 1,
        rrRatio: 2.2,
      }),
    }),
  );
  expect(mocks.refresh).toHaveBeenCalledTimes(1);
  expect(mocks.push).toHaveBeenCalledWith('/journal');
});

test('create artifact submit still works after navigating away from the overview tab', async () => {
  const user = userEvent.setup();

  render(
    <JournalPage
      trades={[]}
      stats={{ trades: 0, winRate: 0, avgRR: 0, netProfit: 0, followPlan: 0 }}
      artifactRoute={createTradeRoute}
    />,
  );

  await screen.findByRole('dialog', { name: /new trade/i }, { timeout: 3_000 });
  await user.type(screen.getByLabelText('Date & Time'), '2026-03-27 09:30');
  await user.type(screen.getByLabelText('Pair'), 'BTCUSDT');
  await user.click(screen.getByLabelText('Long'));
  await user.type(screen.getByLabelText('Risk, %'), '1');
  await user.type(screen.getByLabelText('RR ratio'), '2.2');

  await user.click(screen.getByRole('tab', { name: 'Evidence' }));
  await user.click(screen.getByRole('button', { name: /save trade/i }));

  await waitFor(() => expect(mocks.tradeCreate).toHaveBeenCalled());
});
