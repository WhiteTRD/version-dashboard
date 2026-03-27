import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  listSetupSummaries: vi.fn(),
}));

vi.mock('@/lib/repositories/setups-repository', () => ({
  listSetupSummaries: mocks.listSetupSummaries,
}));

import SetupsRoutePage from '@/app/setups/page';

beforeEach(() => {
  mocks.listSetupSummaries.mockReset();
  mocks.listSetupSummaries.mockResolvedValue([
    {
      id: 's1',
      setupId: 101,
      name: 'Setup#Edge',
      description: 'Edge-based continuation',
      coverImage: null,
      tradeCount: 4,
      winRate: 75,
      avgRR: 1.8,
      netProfitPercent: 3.2,
      followPlanRate: 50,
    },
  ]);
});

test('loads setup summaries from repository and renders them in the setups workspace', async () => {
  const page = await SetupsRoutePage();
  render(page);

  expect(mocks.listSetupSummaries).toHaveBeenCalledTimes(1);
  expect(screen.getByText('Setup#Edge')).toBeInTheDocument();
  expect(screen.getByText('Edge-based continuation')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Stats' }));
  expect(screen.getByRole('table', { name: 'Setup stats table' })).toBeInTheDocument();
  expect(screen.getByText('75.0%')).toBeInTheDocument();
});
