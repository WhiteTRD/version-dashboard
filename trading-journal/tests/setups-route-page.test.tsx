import { render } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import type { ReactNode } from 'react';

const mocks = vi.hoisted(() => ({
  listSetupSummaries: vi.fn(),
  saveSetup: vi.fn(),
  setupGallery: vi.fn(() => null),
}));

vi.mock('@/components/app-shell', () => ({
  AppShell: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

vi.mock('@/components/setups/setup-gallery', () => ({
  SetupGallery: mocks.setupGallery,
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
  mocks.setupGallery.mockReset();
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

test('parses search params and forwards setup artifact route state to SetupGallery', async () => {
  const page = await SetupsRoutePage({ searchParams: { setupId: '101', createSetup: '1' } });
  render(page);

  expect(mocks.listSetupSummaries).toHaveBeenCalledTimes(1);
  expect(mocks.setupGallery).toHaveBeenCalledTimes(1);
  const setupGalleryProps = ((mocks.setupGallery.mock.calls as unknown) as Array<[unknown]>)[0]?.[0];

  expect(setupGalleryProps).toEqual(
    expect.objectContaining({
      artifactRoute: {
        tradeId: null,
        createTrade: false,
        setupId: 101,
        createSetup: true,
        pairId: null,
        createPair: false,
      },
      onSubmit: mocks.saveSetup,
    }),
  );
});
