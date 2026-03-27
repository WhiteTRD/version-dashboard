import { render, screen } from '@testing-library/react';
import { PositionsStatsTable } from '@/components/analytics/positions-stats-table';

test('renders long and short position analytics', () => {
  render(
    <PositionsStatsTable
      rows={[
        { position: 'Long', trades: 4, winRate: 75, avgRR: 1.5, netProfitPercent: 4.2, followPlanRate: 50 },
        { position: 'Short', trades: 2, winRate: 50, avgRR: -0.25, netProfitPercent: -0.8, followPlanRate: 100 },
      ]}
    />,
  );

  expect(screen.getByText('Long')).toBeInTheDocument();
  expect(screen.getByText('Short')).toBeInTheDocument();
  expect(screen.getByText('75.0%')).toBeInTheDocument();
  expect(screen.getByText('1.50R')).toBeInTheDocument();
  expect(screen.getByText('+4.2%')).toBeInTheDocument();
  expect(screen.getByText('-0.8%')).toBeInTheDocument();
});
