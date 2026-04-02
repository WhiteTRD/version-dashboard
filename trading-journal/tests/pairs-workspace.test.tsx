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
  usePathname: () => '/pairs',
  useSearchParams: () => new URLSearchParams(navigation.search),
}));

import { PairsWorkspace } from '@/components/pairs/pairs-workspace';

const emptyArtifactRoute = {
  tradeId: null,
  createTrade: false,
  setupId: null,
  createSetup: false,
  pairId: null,
  createPair: false,
} as const;

const pairs = [
  { id: '21', pairId: 21, symbol: 'EURUSD', marketType: 'FX' as const },
  { id: '22', pairId: 22, symbol: 'BTCUSDT', marketType: 'CRYPTO' as const },
];

beforeEach(() => {
  navigation.push.mockReset();
  navigation.replace.mockReset();
  navigation.refresh.mockReset();
  navigation.search = '';
});

test('renders the pairs registry without the legacy split editor surface', () => {
  render(<PairsWorkspace pairs={pairs} onSubmit={vi.fn()} artifactRoute={emptyArtifactRoute} />);

  expect(screen.getByRole('region', { name: /pairs registry/i })).toBeInTheDocument();
  expect(screen.queryByLabelText('Symbol')).not.toBeInTheDocument();
  expect(screen.queryByText(/update pair/i)).not.toBeInTheDocument();
  expect(screen.queryByText(/maintain the instrument registry used by the blotter/i)).not.toBeInTheDocument();
});

test('new pair pushes create artifact route state instead of resetting an inline editor', async () => {
  const user = userEvent.setup();

  render(<PairsWorkspace pairs={pairs} onSubmit={vi.fn()} artifactRoute={emptyArtifactRoute} />);

  const trigger = screen.getByRole('button', { name: /new pair/i });

  expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
  expect(trigger).toHaveAttribute('aria-expanded', 'false');

  await user.click(trigger);

  expect(navigation.push).toHaveBeenCalledWith('/pairs?createPair=1');
  expect(screen.queryByRole('dialog', { name: /new pair artifact/i })).not.toBeInTheDocument();
});

test('clicking a pair opens a pair artifact route instead of loading the inline editor', async () => {
  const user = userEvent.setup();

  render(<PairsWorkspace pairs={pairs} onSubmit={vi.fn()} artifactRoute={emptyArtifactRoute} />);

  await user.click(screen.getByRole('button', { name: /open btcusdt pair/i }));

  expect(navigation.push).toHaveBeenCalledWith('/pairs?pairId=22');
  expect(screen.queryByLabelText('Symbol')).not.toBeInTheDocument();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

test('renders the create pair artifact from route state and promotes the saved pair into edit route state', async () => {
  const user = userEvent.setup();
  const onSubmit = vi.fn().mockResolvedValue({
    id: 22,
    symbol: 'BTCUSDT',
    marketType: 'CRYPTO',
  });

  navigation.search = 'foo=bar&createPair=1';

  render(
    <PairsWorkspace
      pairs={pairs}
      onSubmit={onSubmit}
      artifactRoute={{ ...emptyArtifactRoute, createPair: true }}
    />,
  );

  expect(await screen.findByRole('dialog', { name: /new pair artifact/i })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: 'Overview' })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: 'Performance' })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: 'Trades' })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: 'Context' })).toBeInTheDocument();

  await user.type(screen.getByLabelText('Symbol'), 'btcusdt');
  await user.click(screen.getByLabelText('Crypto'));
  await user.click(screen.getByRole('button', { name: 'Save pair' }));

  expect(onSubmit).toHaveBeenCalledWith({
    symbol: 'btcusdt',
    marketType: 'CRYPTO',
  });

  await waitFor(() => expect(navigation.push).toHaveBeenCalledWith('/pairs?foo=bar&pairId=22'));
});

test('closing the create artifact while a save is in flight does not reopen the saved pair route', async () => {
  const user = userEvent.setup();
  let resolveSubmit: ((value: { id: number; symbol: string; marketType: 'CRYPTO' }) => void) | undefined;
  const onSubmit = vi.fn().mockImplementation(
    () =>
      new Promise<{ id: number; symbol: string; marketType: 'CRYPTO' }>((resolve) => {
        resolveSubmit = resolve;
      }),
  );

  navigation.search = 'foo=bar&createPair=1';

  render(
    <PairsWorkspace
      pairs={pairs}
      onSubmit={onSubmit}
      artifactRoute={{ ...emptyArtifactRoute, createPair: true }}
    />,
  );

  await user.type(screen.getByLabelText('Symbol'), 'btcusdt');
  await user.click(screen.getByRole('button', { name: 'Save pair' }));

  expect(onSubmit).toHaveBeenCalledWith({
    symbol: 'btcusdt',
    marketType: 'FX',
  });

  await user.click(screen.getByRole('button', { name: /close artifact dialog/i }));
  expect(navigation.push).toHaveBeenCalledWith('/pairs?foo=bar');

  navigation.push.mockClear();
  resolveSubmit?.({ id: 22, symbol: 'BTCUSDT', marketType: 'CRYPTO' });

  await waitFor(() => expect(navigation.push).not.toHaveBeenCalled());
});
