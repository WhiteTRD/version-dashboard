import { render, screen } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getAnalyticsViewData: vi.fn(),
}));

vi.mock('@/lib/repositories/analytics-repository', () => ({
  getAnalyticsViewData: mocks.getAnalyticsViewData,
}));

import AnalyticsRoutePage from '@/app/analytics/page';

beforeEach(() => {
  mocks.getAnalyticsViewData.mockReset();
  mocks.getAnalyticsViewData.mockResolvedValue({
    overview: {
      totalTrades: 3,
      winRate: 66.7,
      avgRR: 1.2,
      netProfitPercent: 2.1,
      followPlanRate: 66.7,
    },
    equitySeries: [
      { tradeId: 1, timestamp: 1736370000000, label: '2025-01-08', equity: 1.1, profitPercent: 1.1 },
      { tradeId: 2, timestamp: 1736456400000, label: '2025-01-09', equity: 2.1, profitPercent: 1 },
    ],
    mistakes: [{ name: 'Late entry', count: 2, tradeRate: 66.7 }],
    pairPerformance: [
      {
        pair: 'BTCUSDT',
        marketType: 'Crypto',
        trades: 2,
        winRate: 50,
        avgRR: 1.4,
        netProfitPercent: 1.3,
        followPlanRate: 50,
      },
    ],
    marketTypePerformance: [
      {
        marketType: 'Crypto',
        trades: 2,
        winRate: 50,
        avgRR: 1.4,
        netProfitPercent: 1.3,
        followPlanRate: 50,
      },
    ],
    positions: [
      { position: 'Long', trades: 2, winRate: 50, avgRR: 1.25, netProfitPercent: 1.6, followPlanRate: 50 },
      { position: 'Short', trades: 1, winRate: 100, avgRR: 1.1, netProfitPercent: 0.5, followPlanRate: 100 },
    ],
    setupPerformance: [
      {
        id: 's2',
        setupId: 2,
        name: 'Setup Bravo',
        description: null,
        coverImage: null,
        tradeCount: 3,
        winRate: 66.7,
        avgRR: 1.4,
        netProfitPercent: 2.8,
        followPlanRate: 66.7,
      },
      {
        id: 's1',
        setupId: 1,
        name: 'Setup Alpha',
        description: null,
        coverImage: null,
        tradeCount: 5,
        winRate: 60,
        avgRR: 1.1,
        netProfitPercent: 1.4,
        followPlanRate: 80,
      },
    ],
  });
});

test('loads analytics view data and renders dashboard sections', async () => {
  const page = await AnalyticsRoutePage();
  render(page);

  expect(mocks.getAnalyticsViewData).toHaveBeenCalledTimes(1);
  expect(screen.getByText(/Analytics \/ Performance board/i)).toBeInTheDocument();
  expect(screen.getByLabelText('Equity curve chart')).toBeInTheDocument();
  expect(screen.getByText('Late entry')).toBeInTheDocument();
  expect(screen.getByRole('table', { name: 'Pair performance table' })).toBeInTheDocument();
  expect(screen.getByRole('table', { name: 'Setup performance table' })).toBeInTheDocument();
  expect(screen.getByRole('table', { name: 'Direction stats table' })).toBeInTheDocument();
  expect(screen.getByText('Market type breakdown')).toBeInTheDocument();
});
