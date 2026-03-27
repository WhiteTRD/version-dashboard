import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  revalidatePath: vi.fn(),
  tradeCreate: vi.fn(),
  tradeUpdate: vi.fn(),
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
    create: mocks.tradeCreate,
    update: mocks.tradeUpdate,
  },
};

import { saveTrade } from '@/app/actions/save-trade';
import { TradeFormDialog } from '@/components/journal/trade-form-dialog';

beforeEach(() => {
  mocks.revalidatePath.mockReset();
  mocks.tradeCreate.mockReset();
  mocks.tradeUpdate.mockReset();
  mocks.setupUpsert.mockReset();
  mocks.mistakeUpsert.mockReset();

  mocks.tradeCreate.mockResolvedValue({ id: 1 });
  mocks.tradeUpdate.mockResolvedValue({ id: 1 });
  mocks.setupUpsert.mockResolvedValue({ id: 7, name: 'Setup#3' });
  mocks.mistakeUpsert.mockResolvedValue({ id: 11, name: 'Mistake#1' });
});

test('dialog submit payload matches the server action contract end to end', async () => {
  const user = userEvent.setup();

  render(<TradeFormDialog open onSubmit={saveTrade} />);

  await user.type(screen.getByLabelText('Date & Time'), '2026-03-27 09:30');
  await user.type(screen.getByLabelText('Pair'), 'BTCUSDT');
  await user.click(screen.getByLabelText('Long'));
  await user.type(screen.getByLabelText('Risk, %'), '1');
  await user.type(screen.getByLabelText('RR ratio'), '2.2');
  await user.click(screen.getByText('Save trade'));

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
});
