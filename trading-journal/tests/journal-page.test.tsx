import { fireEvent, render, screen } from '@testing-library/react';
import { JournalPage } from '@/components/journal/journal-page';
import { TradesTable } from '@/components/journal/trades-table';

test('renders the approved trade ledger columns', () => {
  render(<JournalPage trades={[]} stats={{ trades: 0, winRate: 0, avgRR: 0, netProfit: 0, followPlan: 0 }} />);

  expect(screen.getByText('Trade')).toBeInTheDocument();
  expect(screen.getByText('Date & Time')).toBeInTheDocument();
  expect(screen.getByText('Pair')).toBeInTheDocument();
  expect(screen.getByText('Setup')).toBeInTheDocument();
  expect(screen.getByText('Position')).toBeInTheDocument();
  expect(screen.getByText('Risk, %')).toBeInTheDocument();
  expect(screen.getByText('RR ratio')).toBeInTheDocument();
  expect(screen.getByText('Follow plan')).toBeInTheDocument();
  expect(screen.getByText('Win')).toBeInTheDocument();
  expect(screen.getByText('Profit, %')).toBeInTheDocument();
  expect(screen.getByText('Mistakes')).toBeInTheDocument();
});

test('sorts the trade ledger by clicking column headers', async () => {
  render(
    <TradesTable
      trades={[
        {
          id: '115',
          dateTime: 'January 9, 2025',
          pair: 'BTCUSDT',
          setup: 'Setup#3',
          position: 'LONG',
          riskPercent: 1,
          rrRatio: 2.2,
          followPlan: true,
          isWin: true,
          profitPercent: 1.8,
          mistakes: [],
        },
        {
          id: '114',
          dateTime: 'January 6, 2025',
          pair: 'ETHUSDT',
          setup: 'Setup#2',
          position: 'SHORT',
          riskPercent: 1.5,
          rrRatio: -1,
          followPlan: false,
          isWin: false,
          profitPercent: -1,
          mistakes: ['Lost of context'],
        },
      ]}
    />,
  );

  expect(screen.getAllByRole('row')[1]).toHaveTextContent('115');

  fireEvent.click(screen.getByRole('button', { name: /trade/i }));
  expect(screen.getAllByRole('row')[1]).toHaveTextContent('114');
});
