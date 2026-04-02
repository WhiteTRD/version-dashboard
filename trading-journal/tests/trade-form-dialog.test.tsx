import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { test, vi } from 'vitest';

import { TradeFormDialog } from '@/components/journal/trade-form-dialog';
import { formatDateTimeInput } from '@/lib/validation/trade-schema';

test('submits the required quick-entry fields through the artifact dialog shell', async () => {
  const user = userEvent.setup();
  const onSubmit = vi.fn();

  render(<TradeFormDialog open onSubmit={onSubmit} />);

  expect(await screen.findByRole('dialog', { name: /new trade/i })).toBeInTheDocument();
  expect(screen.queryByRole('region', { name: /quick trade entry/i })).not.toBeInTheDocument();

  await user.type(screen.getByLabelText('Date & Time'), '2026-03-27 09:30');
  await user.type(screen.getByLabelText('Pair'), 'BTCUSDT');
  await user.click(screen.getByLabelText('Long'));
  await user.type(screen.getByLabelText('Risk, %'), '1');
  await user.type(screen.getByLabelText('RR ratio'), '2.2');
  await user.click(screen.getByRole('button', { name: /save trade/i }));

  expect(onSubmit).toHaveBeenCalled();
  expect(onSubmit).toHaveBeenCalledWith(
    expect.objectContaining({
      dateTimeIso: new Date(2026, 2, 27, 9, 30).toISOString(),
      pair: 'BTCUSDT',
      position: 'LONG',
      riskPercent: 1,
      rrRatio: 2.2,
    }),
  );
});

test('prefills edit mode inside the artifact dialog shell', async () => {
  render(
    <TradeFormDialog
      open
      mode="edit"
      initialValues={{
        id: 42,
        dateTimeIso: new Date(2026, 2, 27, 9, 30).toISOString(),
        pair: 'ETHUSDT',
        setup: 'Setup#2',
        position: 'SHORT',
        riskPercent: 1.5,
        rrRatio: 2.2,
        followPlan: true,
        isWin: false,
        profitPercent: -1.4,
        mistakes: ['Lost of context'],
      }}
      onSubmit={vi.fn()}
    />,
  );

  expect(await screen.findByRole('dialog', { name: /edit trade/i })).toBeInTheDocument();
  expect(screen.queryByRole('region', { name: /quick trade entry/i })).not.toBeInTheDocument();
  expect(screen.getByLabelText('Date & Time')).toHaveValue(formatDateTimeInput(new Date(2026, 2, 27, 9, 30).toISOString()));
  expect(screen.getByDisplayValue('ETHUSDT')).toBeInTheDocument();
  expect(screen.getByDisplayValue('Setup#2')).toBeInTheDocument();
  expect(screen.getByLabelText('Short')).toBeChecked();
});

test('shows a save failure message when submission fails after validation passes', async () => {
  const user = userEvent.setup();

  render(<TradeFormDialog open onSubmit={vi.fn().mockRejectedValue(new Error('database unavailable'))} />);

  await screen.findByRole('dialog', { name: /new trade/i });
  await user.type(screen.getByLabelText('Date & Time'), '2026-03-27 09:30');
  await user.type(screen.getByLabelText('Pair'), 'BTCUSDT');
  await user.click(screen.getByLabelText('Long'));
  await user.type(screen.getByLabelText('Risk, %'), '1');
  await user.type(screen.getByLabelText('RR ratio'), '2.2');
  await user.click(screen.getByRole('button', { name: /save trade/i }));

  expect(await screen.findByText('Unable to save the trade.')).toBeInTheDocument();
});

test('shows a validation message and skips submit when the form input is invalid', async () => {
  const user = userEvent.setup();
  const onSubmit = vi.fn();

  render(<TradeFormDialog open onSubmit={onSubmit} />);

  await screen.findByRole('dialog', { name: /new trade/i });
  await user.type(screen.getByLabelText('Date & Time'), 'not-a-date');
  await user.type(screen.getByLabelText('Pair'), 'BTCUSDT');
  await user.type(screen.getByLabelText('Risk, %'), '1');
  await user.type(screen.getByLabelText('RR ratio'), '2.2');
  await user.click(screen.getByRole('button', { name: /save trade/i }));

  expect(await screen.findByText('Please check the entered values.')).toBeInTheDocument();
  expect(onSubmit).not.toHaveBeenCalled();
});
