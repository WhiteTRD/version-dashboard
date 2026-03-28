import { render, screen, within } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  listSetupSummaries: vi.fn(),
  saveSetup: vi.fn(),
}));

vi.mock('@/lib/repositories/setups-repository', () => ({
  listSetupSummaries: mocks.listSetupSummaries,
}));

vi.mock('@/app/actions/save-setup', () => ({
  saveSetup: mocks.saveSetup,
}));

import SetupsRoutePage from '@/app/setups/page';

beforeEach(() => {
  mocks.listSetupSummaries.mockReset();
  mocks.saveSetup.mockReset();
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
  expect(screen.getByRole('heading', { name: 'Setups registry' })).toBeInTheDocument();
  expect(screen.getByRole('list', { name: 'Setup registry' })).toBeInTheDocument();
  expect(screen.getByDisplayValue('Setup#Edge')).toBeInTheDocument();
  const statsTable = screen.getByRole('table', { name: 'Selected setup stats' });
  expect(statsTable).toBeInTheDocument();
  expect(within(statsTable).getByText('75.0%')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'New setup' })).toBeInTheDocument();
});
