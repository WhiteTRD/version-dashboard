import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  saveArtifact: vi.fn(),
}));

vi.mock('@/app/actions/save-artifact', () => ({
  saveArtifact: mocks.saveArtifact,
}));

import { JournalPage } from '@/components/journal/journal-page';

beforeEach(() => {
  mocks.saveArtifact.mockReset();
  mocks.saveArtifact.mockResolvedValue({ id: 55 });
});

test('opens review from explicit affordances and saves through server action', async () => {
  const user = userEvent.setup();

  render(
    <JournalPage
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
      stats={{ trades: 1, winRate: 0, avgRR: -1, netProfit: -1, followPlan: 0 }}
    />,
  );

  await user.click(screen.getByRole('row', { name: /115.*btcusdt.*setup#3/i }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: /open review for trade 115/i }));
  expect(await screen.findByRole('dialog', { name: /trade review canvas/i })).toBeInTheDocument();
  expect(screen.getByLabelText(/trade review metadata/i)).toBeInTheDocument();
  expect(screen.getByLabelText(/trade review workspace/i)).toBeInTheDocument();
  expect(screen.getAllByRole('heading', { name: 'BTCUSDT' }).length).toBeGreaterThan(0);
  expect(screen.getAllByText('HTF').length).toBeGreaterThan(0);

  await user.click(screen.getByRole('button', { name: /close review/i }));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

  await user.click(screen.getByRole('button', { name: /open artifact for trade 115/i }));
  expect(await screen.findByRole('dialog', { name: /trade review canvas/i })).toBeInTheDocument();
  expect(screen.getAllByRole('heading', { name: 'BTCUSDT' }).length).toBeGreaterThan(0);
  expect(screen.getAllByText('HTF').length).toBeGreaterThan(0);

  await user.click(screen.getAllByRole('button', { name: /save artifact/i })[0]);

  await waitFor(() => expect(mocks.saveArtifact).toHaveBeenCalled());
  expect(mocks.saveArtifact).toHaveBeenCalledWith({
    tradeId: 115,
    blocks: [{ id: '1', type: 'timeframe', payload: { label: 'HTF' } }],
  });
});
