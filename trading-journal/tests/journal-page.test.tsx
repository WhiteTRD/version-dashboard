import { render, screen } from '@testing-library/react';
import { JournalPage } from '@/components/journal/journal-page';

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
