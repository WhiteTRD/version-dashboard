import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';

const navigation = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
  refresh: vi.fn(),
  search: '',
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: navigation.push,
    replace: navigation.replace,
    refresh: navigation.refresh,
  }),
  usePathname: () => '/setups',
  useSearchParams: () => new URLSearchParams(navigation.search),
}));

import { SetupGallery } from '@/components/setups/setup-gallery';

const emptyArtifactRoute = {
  tradeId: null,
  createTrade: false,
  setupId: null,
  createSetup: false,
  pairId: null,
  createPair: false,
} as const;

const setups = [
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
    name: 'Fade',
    description: 'Countertrend response',
    coverImage: null,
    tradeCount: 5,
    winRate: 40,
    avgRR: 0.6,
    netProfitPercent: -0.8,
    followPlanRate: 60,
  },
];

beforeEach(() => {
  navigation.push.mockReset();
  navigation.replace.mockReset();
  navigation.refresh.mockReset();
  navigation.search = '';
});

test('renders the setups registry without the legacy inline editor surface', () => {
  render(<SetupGallery setups={setups} artifactRoute={emptyArtifactRoute} />);

  expect(screen.getByRole('region', { name: /setup registry/i })).toBeInTheDocument();
  expect(screen.queryByLabelText('Setup name')).not.toBeInTheDocument();
  expect(screen.queryByRole('table', { name: /selected setup stats/i })).not.toBeInTheDocument();
  expect(screen.queryByText(/setup details/i)).not.toBeInTheDocument();
});

test('new setup pushes create artifact route state instead of resetting an inline editor', async () => {
  const user = userEvent.setup();

  render(<SetupGallery setups={setups} artifactRoute={emptyArtifactRoute} />);

  const trigger = screen.getByRole('button', { name: /new setup/i });

  expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
  expect(trigger).toHaveAttribute('aria-expanded', 'false');

  await user.click(trigger);

  expect(navigation.push).toHaveBeenCalledWith('/setups?createSetup=1');
  expect(screen.queryByRole('dialog', { name: /new setup artifact/i })).not.toBeInTheDocument();
});

test('clicking a setup pushes setup artifact route state instead of loading an inline editor', async () => {
  const user = userEvent.setup();

  render(<SetupGallery setups={setups} artifactRoute={emptyArtifactRoute} />);

  await user.click(screen.getByRole('button', { name: /open fade setup/i }));

  expect(navigation.push).toHaveBeenCalledWith('/setups?setupId=2');
  expect(screen.queryByLabelText('Setup name')).not.toBeInTheDocument();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

test('renders the create setup artifact from route state and promotes the saved setup into edit route state', async () => {
  const user = userEvent.setup();
  const onSubmit = vi.fn().mockResolvedValue({
    id: 7,
    name: 'Range reclaim',
    description: 'Liquidity sweep reversal',
    coverImage: 'https://cdn.example.com/range.png',
  });

  navigation.search = 'foo=bar&createSetup=1';

  render(
    <SetupGallery
      setups={setups}
      onSubmit={onSubmit}
      artifactRoute={{ ...emptyArtifactRoute, createSetup: true }}
    />,
  );

  expect(await screen.findByRole('dialog', { name: /new setup artifact/i })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: 'Definition' })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: 'Gallery' })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: 'Performance' })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: 'Trades' })).toBeInTheDocument();

  await user.type(screen.getByLabelText('Setup name'), 'Range reclaim');
  await user.type(screen.getByLabelText('Description'), 'Liquidity sweep reversal');
  await user.type(screen.getByLabelText('Cover image'), 'https://cdn.example.com/range.png');
  await user.click(screen.getByRole('button', { name: 'Save setup' }));

  expect(onSubmit).toHaveBeenCalledWith({
    name: 'Range reclaim',
    description: 'Liquidity sweep reversal',
    coverImage: 'https://cdn.example.com/range.png',
  });

  await waitFor(() => expect(navigation.push).toHaveBeenCalledWith('/setups?foo=bar&setupId=7'));
});
