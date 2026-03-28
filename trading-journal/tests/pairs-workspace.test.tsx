import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';

import { PairsWorkspace } from '@/components/pairs/pairs-workspace';

test('creates a pair from the registry editor with market type badges visible in the listing', async () => {
  const user = userEvent.setup();
  const onSubmit = vi.fn();

  render(
    <PairsWorkspace
      pairs={[
        { id: '11', pairId: 11, symbol: 'EURUSD', marketType: 'FX' },
        { id: '12', pairId: 12, symbol: 'BTCUSDT', marketType: 'CRYPTO' },
      ]}
      onSubmit={onSubmit}
    />,
  );

  await user.type(screen.getByLabelText('Symbol'), 'btcusdt');
  await user.click(screen.getByLabelText('Crypto'));
  await user.click(screen.getByRole('button', { name: 'Save pair' }));

  expect(screen.getByRole('table', { name: 'Pairs registry' })).toBeInTheDocument();
  expect(within(screen.getByTestId('pair-row-11')).getByText('FX')).toBeInTheDocument();
  expect(within(screen.getByTestId('pair-row-12')).getByText('Crypto')).toBeInTheDocument();
  expect(onSubmit).toHaveBeenCalledWith(
    expect.objectContaining({
      symbol: 'btcusdt',
      marketType: 'CRYPTO',
    }),
  );
});

test('loads an existing pair into the editor and submits an update with its id', async () => {
  const user = userEvent.setup();
  const onSubmit = vi.fn();

  render(
    <PairsWorkspace
      pairs={[
        { id: '21', pairId: 21, symbol: 'EURUSD', marketType: 'FX' },
        { id: '22', pairId: 22, symbol: 'BTCUSDT', marketType: 'CRYPTO' },
      ]}
      onSubmit={onSubmit}
    />,
  );

  await user.click(screen.getByRole('button', { name: 'Edit BTCUSDT pair' }));

  expect(screen.getByLabelText('Symbol')).toHaveValue('BTCUSDT');
  expect(screen.getByLabelText('Crypto')).toBeChecked();
  expect(screen.getByRole('button', { name: 'Update pair' })).toBeInTheDocument();

  await user.clear(screen.getByLabelText('Symbol'));
  await user.type(screen.getByLabelText('Symbol'), 'ethusdt');
  await user.click(screen.getByRole('button', { name: 'Update pair' }));

  expect(onSubmit).toHaveBeenCalledWith({
    id: 22,
    symbol: 'ethusdt',
    marketType: 'CRYPTO',
  });
});
