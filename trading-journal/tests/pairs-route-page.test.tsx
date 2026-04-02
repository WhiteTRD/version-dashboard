import { render } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import type { ReactNode } from 'react';

const mocks = vi.hoisted(() => ({
  listPairs: vi.fn(),
  savePair: vi.fn(),
  pairsWorkspace: vi.fn(() => null),
}));

vi.mock('@/components/app-shell', () => ({
  AppShell: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

vi.mock('@/components/pairs/pairs-workspace', () => ({
  PairsWorkspace: mocks.pairsWorkspace,
}));

vi.mock('@/lib/repositories/catalogs-repository', () => ({
  listPairs: mocks.listPairs,
}));

vi.mock('@/app/actions/save-pair', () => ({
  savePair: mocks.savePair,
}));

import PairsRoutePage from '@/app/pairs/page';

beforeEach(() => {
  mocks.listPairs.mockReset();
  mocks.savePair.mockReset();
  mocks.pairsWorkspace.mockReset();
  mocks.listPairs.mockResolvedValue([
    { id: '7', pairId: 7, symbol: 'BTCUSDT', marketType: 'CRYPTO' },
  ]);
});

test('parses search params and forwards pair artifact route state to PairsWorkspace', async () => {
  const page = await PairsRoutePage({ searchParams: { pairId: '7', createPair: '1' } });
  render(page);

  expect(mocks.listPairs).toHaveBeenCalledTimes(1);
  expect(mocks.pairsWorkspace).toHaveBeenCalledTimes(1);
  const pairsWorkspaceProps = ((mocks.pairsWorkspace.mock.calls as unknown) as Array<[unknown]>)[0]?.[0];

  expect(pairsWorkspaceProps).toEqual(
    expect.objectContaining({
      artifactRoute: {
        tradeId: null,
        createTrade: false,
        setupId: null,
        createSetup: false,
        pairId: 7,
        createPair: true,
      },
      onSubmit: mocks.savePair,
    }),
  );
});
