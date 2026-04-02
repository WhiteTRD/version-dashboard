import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { vi } from 'vitest';

import { TradeArtifactSheet, type TradeArtifactBlock } from '@/components/artifact/trade-artifact-sheet';

const editTrade = {
  id: '115',
  pair: 'BTCUSDT',
  profitPercent: -1,
  dateTime: '2025-01-09T09:30:00Z',
};

const editBlocks: TradeArtifactBlock[] = [
  { id: '1', type: 'timeframe', payload: { label: 'HTF' } },
  {
    id: '2',
    type: 'text',
    payload: { content: '<p>Execution notes</p>' },
  },
  {
    id: '3',
    type: 'image',
    payload: {
      src: 'data:image/png;base64,AAA',
      alt: 'Entry screenshot',
      caption: 'Initial rejection',
    },
  },
  {
    id: '4',
    type: 'gallery',
    payload: {
      columns: 2,
      images: [{ id: 'g1', src: 'data:image/png;base64,BBB', alt: 'Continuation screenshot' }],
    },
  },
];

test('renders the shared artifact shell with tabs, a sticky header, and tab-scoped evidence content', async () => {
  const user = userEvent.setup();

  render(<TradeArtifactSheet open trade={editTrade} blocks={editBlocks} />);

  const dialog = screen.getByRole('dialog', { name: 'BTCUSDT' });

  expect(within(dialog).getByRole('tab', { name: 'Overview' })).toBeInTheDocument();
  expect(within(dialog).getByRole('tab', { name: 'Evidence' })).toBeInTheDocument();
  expect(within(dialog).getByRole('tab', { name: 'Review' })).toBeInTheDocument();
  expect(within(dialog).getByRole('tab', { name: 'Related' })).toBeInTheDocument();
  expect(within(dialog).getByRole('button', { name: /close artifact/i })).toBeInTheDocument();
  expect(within(dialog).getByRole('button', { name: /save artifact/i })).toBeInTheDocument();
  expect(within(dialog).getByLabelText(/artifact context rail/i)).toBeInTheDocument();
  expect(within(dialog).queryByLabelText(/trade review metadata/i)).not.toBeInTheDocument();
  expect(within(dialog).queryByLabelText(/trade review workspace/i)).not.toBeInTheDocument();

  await user.click(within(dialog).getByRole('tab', { name: 'Evidence' }));
  expect(within(dialog).getByAltText('Entry screenshot')).toBeInTheDocument();
  expect(within(dialog).getByAltText('Continuation screenshot')).toBeInTheDocument();

  await user.click(within(dialog).getByRole('tab', { name: 'Review' }));
  expect(within(dialog).getByText('Execution notes')).toBeInTheDocument();
  expect(within(dialog).getByText('HTF')).toBeInTheDocument();

  await user.click(within(dialog).getByRole('tab', { name: 'Related' }));
  expect(within(dialog).getByRole('heading', { name: /unlinked setup/i, level: 3 })).toBeInTheDocument();
  expect(within(dialog).getByRole('heading', { name: 'BTCUSDT', level: 3 })).toBeInTheDocument();
});

test('supports create mode without seeded screenshots while still rendering the shared shell', async () => {
  const user = userEvent.setup();

  render(
    <TradeArtifactSheet
      {...({
        open: true,
        mode: 'create',
        trade: editTrade,
        blocks: [],
      } as any)}
    />,
  );

  const dialog = screen.getByRole('dialog', { name: /trade artifact/i });

  expect(within(dialog).getByRole('tab', { name: 'Overview' })).toBeInTheDocument();
  expect(within(dialog).getByRole('tab', { name: 'Evidence' })).toBeInTheDocument();
  expect(within(dialog).getByRole('tab', { name: 'Review' })).toBeInTheDocument();
  expect(within(dialog).getByRole('tab', { name: 'Related' })).toBeInTheDocument();
  expect(within(dialog).getByRole('button', { name: /save trade/i })).toBeInTheDocument();
  await user.click(within(dialog).getByRole('tab', { name: 'Evidence' }));
  expect(within(dialog).getByText(/no screenshots yet/i)).toBeInTheDocument();
  expect(within(dialog).queryByAltText('Entry screenshot')).not.toBeInTheDocument();
});

test('keeps the close and save actions inside the sticky header', async () => {
  const user = userEvent.setup();
  const onSave = vi.fn().mockResolvedValue(undefined);
  const onOpenChange = vi.fn();

  render(<TradeArtifactSheet open trade={editTrade} blocks={editBlocks} onSave={onSave} onOpenChange={onOpenChange} />);

  await user.click(screen.getByRole('button', { name: /close artifact/i }));
  expect(onOpenChange).toHaveBeenCalledWith(false);

  await user.click(screen.getByRole('button', { name: /save artifact/i }));
  expect(onSave).toHaveBeenCalledWith(editBlocks);
});

test('closes on escape and restores focus to the trigger', async () => {
  const user = userEvent.setup();

  function Harness() {
    const [open, setOpen] = useState(false);

    return (
      <div>
        <button type="button">Outside before</button>
        <button type="button" onClick={() => setOpen(true)}>
          Open artifact
        </button>
        <button type="button">Outside after</button>

        <TradeArtifactSheet open={open} onOpenChange={setOpen} trade={editTrade} blocks={editBlocks} />
      </div>
    );
  }

  render(<Harness />);

  const openButton = screen.getByRole('button', { name: /open artifact/i });
  await user.click(openButton);

  const dialog = screen.getByRole('dialog');
  expect(screen.getByRole('button', { name: /close artifact/i })).toHaveFocus();

  await user.tab({ shift: true });
  expect(dialog).toBeInTheDocument();
  expect(openButton).not.toHaveFocus();
  expect(screen.getByText('Outside before').closest('button')).not.toHaveFocus();
  expect(screen.getByText('Outside after').closest('button')).not.toHaveFocus();

  await user.keyboard('{Escape}');
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(openButton).toHaveFocus();
});

test('shows save errors from the shared shell without exposing internal block details', async () => {
  const user = userEvent.setup();

  render(
    <TradeArtifactSheet
      open
      trade={editTrade}
      blocks={editBlocks}
      onSave={vi.fn().mockRejectedValue(new Error('ZodError: payload.0.type invalid'))}
    />,
  );

  await user.click(screen.getByRole('button', { name: /save artifact/i }));

  expect(await screen.findByText('Unable to save trade artifact. Please review block content.')).toBeInTheDocument();
});

test('preserves mixed review and evidence block order instead of regrouping by block type', async () => {
  const user = userEvent.setup();

  render(
    <TradeArtifactSheet
      open
      trade={editTrade}
      blocks={[
        { id: 'review-text', type: 'text', payload: { content: '<p>Execution notes</p>' } },
        { id: 'review-timeframe', type: 'timeframe', payload: { label: 'HTF' } },
        {
          id: 'evidence-gallery',
          type: 'gallery',
          payload: {
            columns: 2,
            images: [{ id: 'gallery-image', src: 'data:image/png;base64,BBB', alt: 'Gallery shot' }],
          },
        },
        {
          id: 'evidence-image',
          type: 'image',
          payload: { src: 'data:image/png;base64,AAA', alt: 'Entry screenshot', caption: 'Initial rejection' },
        },
      ]}
    />,
  );

  const dialog = screen.getByRole('dialog', { name: 'BTCUSDT' });

  await user.click(within(dialog).getByRole('tab', { name: 'Review' }));
  const reviewLabels = within(dialog)
    .getAllByText(/^Notes$|^Timeframe$/)
    .map((node) => node.textContent);
  expect(reviewLabels.slice(0, 2)).toEqual(['Notes', 'Timeframe']);

  await user.click(within(dialog).getByRole('tab', { name: 'Evidence' }));
  const evidenceImages = within(dialog)
    .getAllByRole('img')
    .map((image) => image.getAttribute('alt'));
  expect(evidenceImages.slice(0, 2)).toEqual(['Gallery shot', 'Entry screenshot']);
});

test('formats edit timestamps with the local formatter instead of forcing UTC', () => {
  const originalDateTimeFormat = Intl.DateTimeFormat;
  const dateTimeFormatSpy = vi.spyOn(Intl, 'DateTimeFormat').mockImplementation((locale, options) =>
    originalDateTimeFormat(locale, options),
  );

  render(<TradeArtifactSheet open trade={editTrade} blocks={editBlocks} />);

  expect(
    dateTimeFormatSpy.mock.calls.some(([, options]) => typeof options === 'object' && options !== null && 'timeZone' in options && options.timeZone === 'UTC'),
  ).toBe(false);

  dateTimeFormatSpy.mockRestore();
});

test('uses edit-specific empty evidence copy when an existing trade has no screenshots', async () => {
  const user = userEvent.setup();

  render(
    <TradeArtifactSheet
      open
      trade={editTrade}
      blocks={[{ id: 'review-text', type: 'text', payload: { content: '<p>Execution notes</p>' } }]}
    />,
  );

  await user.click(screen.getByRole('tab', { name: 'Evidence' }));

  expect(screen.getByText(/no screenshots attached to this trade yet/i)).toBeInTheDocument();
  expect(screen.queryByText(/create mode can stay empty/i)).not.toBeInTheDocument();
});
