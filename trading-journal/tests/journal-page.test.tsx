import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { beforeEach, test, vi } from 'vitest';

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
  usePathname: () => '/journal',
  useSearchParams: () => new URLSearchParams(navigation.search),
}));

import { JournalPage } from '@/components/journal/journal-page';
import { TradesTable } from '@/components/journal/trades-table';

const emptyArtifactRoute = {
  tradeId: null,
  createTrade: false,
  setupId: null,
  createSetup: false,
  pairId: null,
  createPair: false,
} as const;

beforeEach(() => {
  navigation.push.mockReset();
  navigation.replace.mockReset();
  navigation.refresh.mockReset();
  navigation.search = '';
});

test('renders the approved trade ledger columns', () => {
  render(
    <JournalPage
      trades={[]}
      stats={{ trades: 0, winRate: 0, avgRR: 0, netProfit: 0, followPlan: 0 }}
      artifactRoute={emptyArtifactRoute}
    />,
  );

  expect(screen.getByRole('columnheader', { name: 'Trade' })).toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: /date & time/i })).toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: 'Pair' })).toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: 'Setup' })).toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: 'Position' })).toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: 'Risk, %' })).toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: 'RR ratio' })).toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: 'Follow plan' })).toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: 'Win' })).toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: 'Profit, %' })).toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: 'Mistakes' })).toBeInTheDocument();
});

test('sorts the trade ledger by clicking column headers', async () => {
  const firstTradeDate = new Date(2025, 0, 9, 9, 30);
  const secondTradeDate = new Date(2025, 0, 6, 14, 15);
  const expectedFirstTradeDateTime = new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(firstTradeDate);

  render(
    <TradesTable
      trades={[
        {
          id: 115,
          dateTimeIso: firstTradeDate.toISOString(),
          pair: 'BTCUSDT',
          setup: 'Setup#3',
          position: 'LONG',
          riskPercent: 1,
          rrRatio: 2.2,
          followPlan: true,
          isWin: true,
          profitPercent: 1.8,
          mistakes: [],
          artifactBlocks: [],
        },
        {
          id: 114,
          dateTimeIso: secondTradeDate.toISOString(),
          pair: 'ETHUSDT',
          setup: 'Setup#2',
          position: 'SHORT',
          riskPercent: 1.5,
          rrRatio: -1,
          followPlan: false,
          isWin: false,
          profitPercent: -1,
          mistakes: ['Lost of context'],
          artifactBlocks: [],
        },
      ]}
    />,
  );

  expect(screen.getAllByRole('row')[1]).toHaveTextContent('115');
  expect(await screen.findByText(expectedFirstTradeDateTime)).toBeInTheDocument();
  expect(screen.queryByText(firstTradeDate.toISOString())).not.toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: /date & time/i })).toHaveAttribute('aria-sort', 'descending');
  expect(screen.getByRole('columnheader', { name: /trade/i })).not.toHaveAttribute('aria-sort');

  fireEvent.click(screen.getByRole('button', { name: /^trade$/i }));
  expect(screen.getAllByRole('row')[1]).toHaveTextContent('114');
  expect(screen.getByRole('columnheader', { name: /trade/i })).toHaveAttribute('aria-sort', 'ascending');
  expect(screen.getByRole('columnheader', { name: /date & time/i })).not.toHaveAttribute('aria-sort');
});

test('renders a neutral timestamp placeholder in server markup before local-time hydration', () => {
  const serverTradeDate = new Date(2025, 0, 9, 9, 30);
  const expectedLocalTradeDateTime = new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(serverTradeDate);

  const html = renderToString(
    <TradesTable
      trades={[
        {
          id: 115,
          dateTimeIso: serverTradeDate.toISOString(),
          pair: 'BTCUSDT',
          setup: 'Setup#3',
          position: 'LONG',
          riskPercent: 1,
          rrRatio: 2.2,
          followPlan: true,
          isWin: true,
          profitPercent: 1.8,
          mistakes: ['Late entry'],
          artifactBlocks: [],
        },
      ]}
    />,
  );

  expect(html).toContain(`<time dateTime="${serverTradeDate.toISOString()}">—</time>`);
  expect(html).not.toContain(expectedLocalTradeDateTime);
});

test('sorts mixed-width trade IDs numerically', () => {
  render(
    <TradesTable
      trades={[
        {
          id: 10,
          dateTimeIso: '2025-01-10T09:30:00Z',
          pair: 'BTCUSDT',
          setup: 'Setup#3',
          position: 'LONG',
          riskPercent: 1,
          rrRatio: 2.2,
          followPlan: true,
          isWin: true,
          profitPercent: 1.8,
          mistakes: [],
          artifactBlocks: [],
        },
        {
          id: 9,
          dateTimeIso: '2025-01-09T09:30:00Z',
          pair: 'ETHUSDT',
          setup: 'Setup#2',
          position: 'SHORT',
          riskPercent: 1.5,
          rrRatio: -1,
          followPlan: false,
          isWin: false,
          profitPercent: -1,
          mistakes: ['Lost of context'],
          artifactBlocks: [],
        },
        {
          id: 11,
          dateTimeIso: '2025-01-11T09:30:00Z',
          pair: 'SOLUSDT',
          setup: 'Setup#1',
          position: 'LONG',
          riskPercent: 0.5,
          rrRatio: 3.1,
          followPlan: true,
          isWin: true,
          profitPercent: 2.4,
          mistakes: [],
          artifactBlocks: [],
        },
      ]}
    />,
  );

  fireEvent.click(screen.getByRole('button', { name: /^trade$/i }));

  const tradeRows = screen.getAllByRole('row').slice(1, 4).map((row) => row.textContent ?? '');
  expect(tradeRows[0]).toContain('9');
  expect(tradeRows[1]).toContain('10');
  expect(tradeRows[2]).toContain('11');
});

test('formats quick stats with domain-specific units', () => {
  render(
    <JournalPage
      trades={[]}
      stats={{ trades: 12, winRate: 66.7, avgRR: 1.25, netProfit: 12.3, followPlan: 75 }}
      artifactRoute={emptyArtifactRoute}
    />,
  );

  expect(screen.getByText('12')).toBeInTheDocument();
  expect(screen.getByText('66.7%')).toBeInTheDocument();
  expect(screen.getByText('1.25R')).toBeInTheDocument();
  expect(screen.getByText('+12.3%')).toBeInTheDocument();
  expect(screen.getByText('75.0%')).toBeInTheDocument();
});

test('renders the blotter workspace without the legacy trade inspector region', () => {
  render(
    <JournalPage
      trades={[]}
      stats={{ trades: 0, winRate: 0, avgRR: 0, netProfit: 0, followPlan: 0 }}
      artifactRoute={emptyArtifactRoute}
    />,
  );

  expect(screen.getByRole('region', { name: /journal workspace/i })).toBeInTheDocument();
  expect(screen.getByRole('region', { name: /command bar/i })).toBeInTheDocument();
  expect(screen.getByRole('region', { name: /command bar/i })).toHaveClass('sticky', 'top-4', 'z-20');
  expect(screen.getByRole('region', { name: /trade blotter/i })).toBeInTheDocument();
  expect(screen.queryByRole('region', { name: /trade inspector/i })).not.toBeInTheDocument();
  expect(screen.queryByText(/inspector placeholder/i)).not.toBeInTheDocument();
});

test('new trade trigger pushes create artifact route state instead of opening a docked panel', async () => {
  const user = userEvent.setup();

  render(
    <JournalPage
      trades={[]}
      stats={{ trades: 0, winRate: 0, avgRR: 0, netProfit: 0, followPlan: 0 }}
      artifactRoute={emptyArtifactRoute}
    />,
  );

  const trigger = screen.getByRole('button', { name: /\+ new trade/i });

  expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
  expect(trigger).toHaveAttribute('aria-expanded', 'false');
  expect(screen.queryByRole('region', { name: /quick trade entry/i })).not.toBeInTheDocument();

  await user.click(trigger);

  expect(navigation.push).toHaveBeenCalledWith('/journal?createTrade=1');
  expect(screen.queryByRole('dialog', { name: /new trade/i })).not.toBeInTheDocument();
});

test('renders the create trade artifact from route state', async () => {
  render(
    <JournalPage
      trades={[]}
      stats={{ trades: 0, winRate: 0, avgRR: 0, netProfit: 0, followPlan: 0 }}
      artifactRoute={{ ...emptyArtifactRoute, createTrade: true }}
    />,
  );

  expect(await screen.findByRole('dialog', { name: /new trade/i }, { timeout: 3_000 })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: 'Overview' })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: 'Evidence' })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: 'Review' })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: 'Related' })).toBeInTheDocument();
  expect(screen.queryByRole('region', { name: /quick trade entry/i })).not.toBeInTheDocument();
});

test('clicking a trade row pushes trade artifact route state instead of selecting an inspector', async () => {
  const user = userEvent.setup();

  render(
    <JournalPage
      trades={[
        {
          id: 115,
          dateTimeIso: '2025-01-09T09:30:00Z',
          pair: 'BTCUSDT',
          setup: 'Breakout',
          position: 'LONG',
          riskPercent: 1,
          rrRatio: 2.2,
          followPlan: true,
          isWin: true,
          profitPercent: 1.8,
          mistakes: [],
          artifactBlocks: [{ id: '1', type: 'timeframe', payload: { label: 'HTF' } }],
        },
        {
          id: 114,
          dateTimeIso: '2025-01-06T14:15:00Z',
          pair: 'ETHUSDT',
          setup: 'Reclaim',
          position: 'SHORT',
          riskPercent: 1.5,
          rrRatio: -1,
          followPlan: false,
          isWin: false,
          profitPercent: -1,
          mistakes: ['Lost of context'],
          artifactBlocks: [],
        },
      ]}
      stats={{ trades: 2, winRate: 50, avgRR: 0.6, netProfit: 0.8, followPlan: 50 }}
      artifactRoute={emptyArtifactRoute}
    />,
  );

  await user.click(screen.getByRole('row', { name: /114.*ethusdt.*reclaim/i }));

  expect(navigation.push).toHaveBeenCalledWith('/journal?tradeId=114');
  expect(screen.queryByRole('region', { name: /trade inspector/i })).not.toBeInTheDocument();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

test('pressing enter on a focused trade row pushes the same artifact route state', async () => {
  const user = userEvent.setup();

  render(
    <JournalPage
      trades={[
        {
          id: 115,
          dateTimeIso: '2025-01-09T09:30:00Z',
          pair: 'BTCUSDT',
          setup: 'Breakout',
          position: 'LONG',
          riskPercent: 1,
          rrRatio: 2.2,
          followPlan: true,
          isWin: true,
          profitPercent: 1.8,
          mistakes: [],
          artifactBlocks: [{ id: '1', type: 'timeframe', payload: { label: 'HTF' } }],
        },
      ]}
      stats={{ trades: 1, winRate: 100, avgRR: 2.2, netProfit: 1.8, followPlan: 100 }}
      artifactRoute={emptyArtifactRoute}
    />,
  );

  const row = screen.getByRole('row', { name: /115.*btcusdt.*breakout/i });
  row.focus();
  expect(row).toHaveFocus();

  await user.keyboard('{Enter}');

  expect(navigation.push).toHaveBeenCalledWith('/journal?tradeId=115');
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
