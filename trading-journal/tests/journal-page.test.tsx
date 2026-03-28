import { fireEvent, render, screen } from '@testing-library/react';
import { JournalPage } from '@/components/journal/journal-page';
import { TradesTable } from '@/components/journal/trades-table';

test('renders the approved trade ledger columns', () => {
  render(<JournalPage trades={[]} stats={{ trades: 0, winRate: 0, avgRR: 0, netProfit: 0, followPlan: 0 }} />);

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
  render(
    <TradesTable
      trades={[
        {
          id: 115,
          dateTimeIso: '2025-01-09T09:30:00Z',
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
          dateTimeIso: '2025-01-06T14:15:00Z',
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
  expect(screen.getByText(/Jan 9, 2025/i)).toBeInTheDocument();
  expect(screen.queryByText('2025-01-09T09:30:00Z')).not.toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: /date & time/i })).toHaveAttribute('aria-sort', 'descending');
  expect(screen.getByRole('columnheader', { name: /trade/i })).not.toHaveAttribute('aria-sort');

  fireEvent.click(screen.getByRole('button', { name: /^trade$/i }));
  expect(screen.getAllByRole('row')[1]).toHaveTextContent('114');
  expect(screen.getByRole('columnheader', { name: /trade/i })).toHaveAttribute('aria-sort', 'ascending');
  expect(screen.getByRole('columnheader', { name: /date & time/i })).not.toHaveAttribute('aria-sort');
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
    />,
  );

  expect(screen.getByText('12')).toBeInTheDocument();
  expect(screen.getByText('66.7%')).toBeInTheDocument();
  expect(screen.getByText('1.25R')).toBeInTheDocument();
  expect(screen.getByText('+12.3%')).toBeInTheDocument();
  expect(screen.getByText('75.0%')).toBeInTheDocument();
});

test('renders the blotter workspace skeleton landmarks', () => {
  render(<JournalPage trades={[]} stats={{ trades: 0, winRate: 0, avgRR: 0, netProfit: 0, followPlan: 0 }} />);

  expect(screen.getByRole('region', { name: /journal workspace/i })).toHaveClass(
    'grid',
    'lg:grid-cols-[minmax(0,1.55fr)_minmax(340px,0.95fr)]',
  );
  expect(screen.getByRole('region', { name: /command bar/i })).toBeInTheDocument();
  expect(screen.getByRole('region', { name: /command bar/i })).toHaveClass('sticky', 'top-4', 'z-20');
  expect(screen.getByRole('region', { name: /trade blotter/i })).toBeInTheDocument();
  expect(screen.getByRole('region', { name: /trade inspector/i })).toBeInTheDocument();
  expect(screen.getByText(/inspector placeholder/i)).toBeInTheDocument();
});
