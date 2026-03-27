import { render, screen } from '@testing-library/react';
import { PositionsStatsTable } from '@/components/analytics/positions-stats-table';

test('renders long and short position analytics', () => {
  render(<PositionsStatsTable rows={[{ position: 'Long' }, { position: 'Short' }]} />);
  expect(screen.getByText('Long')).toBeInTheDocument();
  expect(screen.getByText('Short')).toBeInTheDocument();
});
