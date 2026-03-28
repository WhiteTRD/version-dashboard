import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import { SetupGallery } from '@/components/setups/setup-gallery';

test('renders a setup registry with the selected setup stats in the editor panel', () => {
  render(
    <SetupGallery
      setups={[
        {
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
        },
        {
          id: 's2',
          setupId: 2,
          name: 'Pullback',
          description: null,
          coverImage: null,
          tradeCount: 5,
          winRate: 40,
          avgRR: 0.6,
          netProfitPercent: -0.8,
          followPlanRate: 60,
        },
      ]}
    />,
  );

  expect(screen.getByRole('list', { name: 'Setup registry' })).toBeInTheDocument();
  expect(screen.getByDisplayValue('Breakout')).toBeInTheDocument();
  const statsTable = screen.getByRole('table', { name: 'Selected setup stats' });
  expect(statsTable).toBeInTheDocument();
  expect(within(statsTable).getByText('12')).toBeInTheDocument();
  expect(within(statsTable).getByText('66.7%')).toBeInTheDocument();
  expect(within(statsTable).getByText('1.25R')).toBeInTheDocument();
  expect(within(statsTable).getByText('+3.4%')).toBeInTheDocument();
  expect(within(statsTable).getByText('83.3%')).toBeInTheDocument();
});

test('selects an existing setup and submits an update from the detail editor', async () => {
  const user = userEvent.setup();
  const onSubmit = vi.fn();

  render(
    <SetupGallery
      setups={[
        {
          id: 's1',
          setupId: 1,
          name: 'Breakout',
          description: 'Trend continuation',
          coverImage: null,
          tradeCount: 3,
          winRate: 66.7,
          avgRR: 1.25,
          netProfitPercent: 2.4,
          followPlanRate: 100,
        },
        {
          id: 's2',
          setupId: 2,
          name: 'Fade',
          description: 'Countertrend response',
          coverImage: 'https://cdn.example.com/fade.png',
          tradeCount: 8,
          winRate: 37.5,
          avgRR: 0.85,
          netProfitPercent: -1.1,
          followPlanRate: 50,
        },
      ]}
      onSubmit={onSubmit}
    />,
  );

  await user.click(screen.getByRole('button', { name: 'Select Fade setup' }));

  expect(screen.getByLabelText('Setup name')).toHaveValue('Fade');
  expect(screen.getByLabelText('Description')).toHaveValue('Countertrend response');
  expect(screen.getByLabelText('Cover image')).toHaveValue('https://cdn.example.com/fade.png');
  expect(screen.getByRole('button', { name: 'Update setup' })).toBeInTheDocument();

  await user.clear(screen.getByLabelText('Setup name'));
  await user.type(screen.getByLabelText('Setup name'), 'Fade v2');
  await user.click(screen.getByRole('button', { name: 'Update setup' }));

  expect(onSubmit).toHaveBeenCalledWith({
    id: 2,
    name: 'Fade v2',
    description: 'Countertrend response',
    coverImage: 'https://cdn.example.com/fade.png',
  });
});

test('keeps cleared optional setup fields empty after an update response returns nulls', async () => {
  const user = userEvent.setup();
  const onSubmit = vi.fn().mockResolvedValue({
    id: 1,
    name: 'Breakout',
    description: null,
    coverImage: null,
  });

  render(
    <SetupGallery
      setups={[
        {
          id: 's1',
          setupId: 1,
          name: 'Breakout',
          description: 'Trend continuation',
          coverImage: 'https://cdn.example.com/breakout.png',
          tradeCount: 3,
          winRate: 66.7,
          avgRR: 1.25,
          netProfitPercent: 2.4,
          followPlanRate: 100,
        },
      ]}
      onSubmit={onSubmit}
    />,
  );

  await user.clear(screen.getByLabelText('Description'));
  await user.clear(screen.getByLabelText('Cover image'));
  await user.click(screen.getByRole('button', { name: 'Update setup' }));

  expect(screen.getByLabelText('Description')).toHaveValue('');
  expect(screen.getByLabelText('Cover image')).toHaveValue('');
});

test('resets the editor for a new setup and submits without an id', async () => {
  const user = userEvent.setup();
  const onSubmit = vi.fn();

  render(
    <SetupGallery
      setups={[
        {
          id: 's1',
          setupId: 1,
          name: 'Breakout',
          description: 'Trend continuation',
          coverImage: null,
          tradeCount: 3,
          winRate: 66.7,
          avgRR: 1.25,
          netProfitPercent: 2.4,
          followPlanRate: 100,
        },
      ]}
      onSubmit={onSubmit}
    />,
  );

  await user.click(screen.getByRole('button', { name: 'New setup' }));
  expect(screen.getByLabelText('Setup name')).toHaveValue('');
  expect(screen.getByRole('button', { name: 'Save setup' })).toBeInTheDocument();

  await user.type(screen.getByLabelText('Setup name'), 'Range reclaim');
  await user.type(screen.getByLabelText('Description'), 'Liquidity sweep reversal');
  await user.type(screen.getByLabelText('Cover image'), 'https://cdn.example.com/range.png');
  await user.click(screen.getByRole('button', { name: 'Save setup' }));

  expect(onSubmit).toHaveBeenCalledWith({
    name: 'Range reclaim',
    description: 'Liquidity sweep reversal',
    coverImage: 'https://cdn.example.com/range.png',
  });
});
