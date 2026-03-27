import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  saveArtifact: vi.fn(),
}));

vi.mock('@/app/actions/save-artifact', () => ({
  saveArtifact: mocks.saveArtifact,
}));

import { TradesTable } from '@/components/journal/trades-table';

beforeEach(() => {
  mocks.saveArtifact.mockReset();
  mocks.saveArtifact.mockResolvedValue({ id: 55 });
});

test('opens artifact overlay from a trade row and saves through server action', async () => {
  const user = userEvent.setup();

  render(
    <TradesTable
      trades={[
        {
          id: 115,
          dateTimeIso: '2025-01-09T09:30:00Z',
          pair: 'BTCUSDT',
          setup: 'Setup#3',
          position: 'LONG',
          riskPercent: 1,
          rrRatio: -1,
          followPlan: false,
          isWin: false,
          profitPercent: -1,
          mistakes: ['Lost of context'],
          artifactBlocks: [{ id: '1', type: 'timeframe', payload: { label: 'HTF' } }],
        },
      ]}
    />,
  );

  await user.click(screen.getByRole('button', { name: /open artifact for trade 115/i }));
  expect(await screen.findByRole('dialog')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'BTCUSDT' })).toBeInTheDocument();
  expect(screen.getByText('HTF')).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: /save artifact/i }));

  await waitFor(() => expect(mocks.saveArtifact).toHaveBeenCalled());
  expect(mocks.saveArtifact).toHaveBeenCalledWith({
    tradeId: 115,
    blocks: [{ id: '1', type: 'timeframe', payload: { label: 'HTF' } }],
  });
});
