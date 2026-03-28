import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';

import { TradeFormDialog } from '@/components/journal/trade-form-dialog';
import { formatDateTimeInput } from '@/lib/validation/trade-schema';

test('submits the required quick-entry fields', async () => {
  const user = userEvent.setup();
  const onSubmit = vi.fn();

  render(<TradeFormDialog open onSubmit={onSubmit} />);

  expect(screen.getByRole('region', { name: /quick trade entry/i })).toBeInTheDocument();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

  await user.type(screen.getByLabelText('Date & Time'), '2026-03-27 09:30');
  await user.type(screen.getByLabelText('Pair'), 'BTCUSDT');
  await user.click(screen.getByLabelText('Long'));
  await user.type(screen.getByLabelText('Risk, %'), '1');
  await user.type(screen.getByLabelText('RR ratio'), '2.2');
  await user.click(screen.getByText('Save trade'));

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

test('prefills edit mode and exposes docked panel semantics', () => {
  render(
    <TradeFormDialog
      open
      panelId="journal-trade-entry-panel"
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

  expect(screen.getByRole('region', { name: /quick trade entry/i })).toBeInTheDocument();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(screen.getByRole('region', { name: /quick trade entry/i })).toHaveAttribute('id', 'journal-trade-entry-panel');
  expect(screen.getByLabelText('Date & Time')).toHaveValue(formatDateTimeInput(new Date(2026, 2, 27, 9, 30).toISOString()));
  expect(screen.getByDisplayValue('ETHUSDT')).toBeInTheDocument();
  expect(screen.getByDisplayValue('Setup#2')).toBeInTheDocument();
  expect(screen.getByLabelText('Short')).toBeChecked();
});
