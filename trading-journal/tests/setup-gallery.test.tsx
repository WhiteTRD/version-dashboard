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

  expect(screen.queryByRole('tab', { name: 'Stats' })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Setups' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Stats' })).toBeInTheDocument();
  expect(screen.getByText('+ New setup')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Stats' }));
  const table = screen.getByRole('table', { name: 'Setup stats table' });
  expect(table).toBeInTheDocument();
  expect(table).toHaveClass('min-w-[900px]');
  expect(table.parentElement).toHaveClass('overflow-x-auto');
  expect(screen.queryByText('+ New setup')).not.toBeInTheDocument();
});
