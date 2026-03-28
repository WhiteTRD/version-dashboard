import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';

import { PairsWorkspace } from '@/components/pairs/pairs-workspace';

test('submits pair market type from the workspace form', async () => {
  const user = userEvent.setup();
  const onSubmit = vi.fn();

  render(<PairsWorkspace onSubmit={onSubmit} />);

  await user.type(screen.getByLabelText('Symbol'), 'btcusdt');
  await user.click(screen.getByLabelText('Crypto'));
  await user.click(screen.getByRole('button', { name: 'Save pair' }));

  expect(onSubmit).toHaveBeenCalledWith(
    expect.objectContaining({
      symbol: 'btcusdt',
      marketType: 'CRYPTO',
    }),
  );
});
