import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { test, vi } from 'vitest';

import { SetupArtifactDialog } from '@/components/setups/setup-artifact-dialog';

const editSetup = {
  id: 's1',
  setupId: 1,
  name: 'Breakout',
  description: 'Opening range continuation',
  coverImage: 'https://cdn.example.com/breakout.png',
  tradeCount: 12,
  winRate: 66.7,
  avgRR: 1.25,
  netProfitPercent: 3.4,
  followPlanRate: 83.3,
};

test('renders the shared setup artifact shell with definition, gallery, performance, and trades tabs', async () => {
  const user = userEvent.setup();
  const onOpenChange = vi.fn();

  render(<SetupArtifactDialog open setup={editSetup} onOpenChange={onOpenChange} />);

  const dialog = screen.getByRole('dialog', { name: 'Breakout' });

  expect(within(dialog).getByRole('tab', { name: 'Definition' })).toBeInTheDocument();
  expect(within(dialog).getByRole('tab', { name: 'Gallery' })).toBeInTheDocument();
  expect(within(dialog).getByRole('tab', { name: 'Performance' })).toBeInTheDocument();
  expect(within(dialog).getByRole('tab', { name: 'Trades' })).toBeInTheDocument();
  expect(within(dialog).getByRole('button', { name: /save setup/i })).toBeInTheDocument();
  expect(within(dialog).getByRole('button', { name: /close artifact dialog/i })).toBeInTheDocument();
  expect(within(dialog).getByLabelText(/artifact context rail/i)).toBeInTheDocument();
  expect(within(dialog).getByLabelText('Setup name')).toHaveValue('Breakout');

  await user.click(within(dialog).getByRole('tab', { name: 'Gallery' }));
  expect(within(dialog).getByAltText('Breakout cover')).toBeInTheDocument();

  await user.click(within(dialog).getByRole('tab', { name: 'Performance' }));
  const statsTable = within(dialog).getByRole('table', { name: /selected setup stats/i });
  expect(statsTable).toBeInTheDocument();
  expect(within(statsTable).getByText('66.7%')).toBeInTheDocument();

  await user.click(within(dialog).getByRole('tab', { name: 'Trades' }));
  expect(within(dialog).getByRole('heading', { name: /12 linked trades/i, level: 3 })).toBeInTheDocument();
});

test('supports create mode with empty states and submits setup fields through the artifact shell', async () => {
  const user = userEvent.setup();
  const onSubmit = vi.fn().mockResolvedValue({ id: 11 });

  render(
    <SetupArtifactDialog
      open
      mode="create"
      setup={null}
      onSubmit={onSubmit}
      onOpenChange={vi.fn()}
    />,
  );

  const dialog = screen.getByRole('dialog', { name: /new setup artifact/i });

  expect(within(dialog).getByRole('tab', { name: 'Definition' })).toBeInTheDocument();
  expect(within(dialog).getByRole('tab', { name: 'Gallery' })).toBeInTheDocument();
  expect(within(dialog).getByRole('tab', { name: 'Performance' })).toBeInTheDocument();
  expect(within(dialog).getByRole('tab', { name: 'Trades' })).toBeInTheDocument();

  await user.click(within(dialog).getByRole('tab', { name: 'Gallery' }));
  expect(within(dialog).getByText(/add a cover image or screenshot after the setup is saved/i)).toBeInTheDocument();

  await user.click(within(dialog).getByRole('tab', { name: 'Definition' }));
  await user.type(within(dialog).getByLabelText('Setup name'), 'Range reclaim');
  await user.type(within(dialog).getByLabelText('Description'), 'Liquidity sweep reversal');
  await user.type(within(dialog).getByLabelText('Cover image'), 'https://cdn.example.com/range.png');
  await user.click(within(dialog).getByRole('button', { name: 'Save setup' }));

  expect(onSubmit).toHaveBeenCalledWith({
    name: 'Range reclaim',
    description: 'Liquidity sweep reversal',
    coverImage: 'https://cdn.example.com/range.png',
  });
});
