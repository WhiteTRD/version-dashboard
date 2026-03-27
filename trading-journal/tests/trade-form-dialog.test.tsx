import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';

import { TradeFormDialog } from '@/components/journal/trade-form-dialog';

test('submits the required quick-entry fields', async () => {
  const user = userEvent.setup();
  const onSubmit = vi.fn();

  render(<TradeFormDialog open onSubmit={onSubmit} />);

  await user.type(screen.getByLabelText('Date & Time'), '2026-03-27 09:30');
  await user.type(screen.getByLabelText('Pair'), 'BTCUSDT');
  await user.click(screen.getByLabelText('Long'));
  await user.type(screen.getByLabelText('Risk, %'), '1');
  await user.type(screen.getByLabelText('RR ratio'), '2.2');
  await user.click(screen.getByText('Save trade'));

  expect(onSubmit).toHaveBeenCalled();
});
