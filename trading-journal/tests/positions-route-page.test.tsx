import { render, screen } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getPositionsViewData: vi.fn(),
}));

vi.mock('@/lib/repositories/analytics-repository', () => ({
  getPositionsViewData: mocks.getPositionsViewData,
}));

import PositionsRoutePage from '@/app/positions/page';

beforeEach(() => {
  mocks.getPositionsViewData.mockReset();
  mocks.getPositionsViewData.mockResolvedValue({
    overview: {
      totalTrades: 4,
      winRate: 50,
      avgRR: 0.75,
      netProfitPercent: 1.5,
      followPlanRate: 75,
    },
    rows: [
      { position: 'Long', trades: 3, winRate: 66.7, avgRR: 1.2, netProfitPercent: 2.4, followPlanRate: 66.7 },
      { position: 'Short', trades: 1, winRate: 0, avgRR: -0.6, netProfitPercent: -0.9, followPlanRate: 100 },
    ],
  });
});

test('loads dedicated positions data and renders long/short analytics table', async () => {
  const page = await PositionsRoutePage();
  render(page);

  expect(mocks.getPositionsViewData).toHaveBeenCalledTimes(1);
  expect(screen.getByText(/Positions \/ Direction/i)).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Positions' })).toBeInTheDocument();
  expect(screen.getByText(/Dedicated view for directional edge/i)).toBeInTheDocument();
  expect(screen.getByRole('table', { name: 'Direction stats table' })).toBeInTheDocument();
  expect(screen.getByText('+2.4%')).toBeInTheDocument();
});
