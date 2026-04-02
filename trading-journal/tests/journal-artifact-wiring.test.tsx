import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  saveArtifact: vi.fn(),
  push: vi.fn(),
  replace: vi.fn(),
  refresh: vi.fn(),
  search: 'foo=bar&tradeId=115',
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mocks.push,
    replace: mocks.replace,
    refresh: mocks.refresh,
  }),
  usePathname: () => '/journal',
  useSearchParams: () => new URLSearchParams(mocks.search),
}));

vi.mock('@/app/actions/save-artifact', () => ({
  saveArtifact: mocks.saveArtifact,
}));

import { JournalPage } from '@/components/journal/journal-page';

const openTradeRoute = {
  tradeId: 115,
  createTrade: false,
  setupId: null,
  createSetup: false,
  pairId: null,
  createPair: false,
} as const;

beforeEach(() => {
  mocks.saveArtifact.mockReset();
  mocks.push.mockReset();
  mocks.replace.mockReset();
  mocks.refresh.mockReset();
  mocks.search = 'foo=bar&tradeId=115';
  mocks.saveArtifact.mockResolvedValue({ id: 55 });
});

test('renders the trade artifact from route state, saves via server action, and clears the route on close', async () => {
  const user = userEvent.setup();

  render(
    <JournalPage
      trades={[
        {
          id: 115,
          dateTimeIso: '2025-01-09T09:30:00Z',
          pair: 'BTCUSDT',
          setup: 'Setup#3',
          position: 'LONG',
          riskPercent: 1,
          rrRatio: -1,
          followPlan: false,
          isWin: false,
          profitPercent: -1,
          mistakes: ['Lost of context'],
          artifactBlocks: [{ id: '1', type: 'timeframe', payload: { label: 'HTF' } }],
        },
      ]}
      stats={{ trades: 1, winRate: 0, avgRR: -1, netProfit: -1, followPlan: 0 }}
      artifactRoute={openTradeRoute}
    />,
  );

  expect(await screen.findByRole('dialog', { name: 'BTCUSDT' }, { timeout: 3_000 })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: 'Overview' })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: 'Evidence' })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: 'Review' })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: 'Related' })).toBeInTheDocument();
  expect(screen.getByLabelText(/artifact context rail/i)).toBeInTheDocument();

  await user.click(screen.getByRole('tab', { name: 'Related' }));
  expect(screen.getByRole('heading', { name: 'Setup#3', level: 3 })).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: /unlinked setup/i, level: 3 })).not.toBeInTheDocument();

  await user.click(screen.getByRole('tab', { name: 'Review' }));
  expect(screen.getAllByText('HTF').length).toBeGreaterThan(0);

  await user.click(screen.getByRole('button', { name: 'Save artifact' }));

  await waitFor(() => expect(mocks.saveArtifact).toHaveBeenCalled());
  expect(mocks.saveArtifact).toHaveBeenCalledWith({
    tradeId: 115,
    blocks: [{ id: '1', type: 'timeframe', payload: { label: 'HTF' } }],
  });

  await user.click(screen.getByRole('button', { name: /close artifact dialog/i }));
  expect(mocks.push).toHaveBeenCalledWith('/journal?foo=bar');
});
