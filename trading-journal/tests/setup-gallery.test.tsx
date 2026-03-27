import { fireEvent, render, screen } from '@testing-library/react';
import { SetupGallery } from '@/components/setups/setup-gallery';

test('renders setup cards and a create-new card', () => {
  render(<SetupGallery setups={[{ id: 's1', name: 'Setup#1' }]} />);

  expect(screen.getByText('Setup#1')).toBeInTheDocument();
  expect(screen.getByText('+ New setup')).toBeInTheDocument();
});

test('switches from setups gallery to stats table', () => {
  render(
    <SetupGallery
      setups={[
        {
          id: 's1',
          name: 'Setup#1',
          tradeCount: 3,
          winRate: 66.7,
          avgRR: 1.25,
          netProfitPercent: 2.4,
          followPlanRate: 100,
        },
      ]}
    />,
  );

  expect(screen.getByText('+ New setup')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('tab', { name: 'Stats' }));
  expect(screen.getByRole('table', { name: 'Setup stats table' })).toBeInTheDocument();
  expect(screen.queryByText('+ New setup')).not.toBeInTheDocument();
});
