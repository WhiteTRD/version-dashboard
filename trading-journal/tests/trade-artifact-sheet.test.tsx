import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { vi } from 'vitest';

import { TradeArtifactSheet } from '@/components/artifact/trade-artifact-sheet';

test('renders the full-screen review canvas shell with metadata rail and review workspace', () => {
  render(
    <TradeArtifactSheet
      open
      trade={{ id: '115', pair: 'BTCUSDT', profitPercent: -1, dateTime: '2025-01-09T09:30:00Z' }}
      blocks={[{ id: '1', type: 'timeframe', payload: { label: 'HTF' } }]}
    />,
  );

  const dialog = screen.getByRole('dialog', { name: 'BTCUSDT' });
  const metadataRail = within(dialog).getByLabelText(/trade review metadata/i);
  const reviewWorkspace = within(dialog).getByLabelText(/trade review workspace/i);

  expect(within(dialog).getByText(/trade review canvas/i)).toBeInTheDocument();
  expect(within(metadataRail).getByRole('heading', { name: 'BTCUSDT' })).toBeInTheDocument();
  expect(within(metadataRail).getByText(/p&l/i)).toBeInTheDocument();
  expect(within(metadataRail).getByText('HTF')).toBeInTheDocument();
  expect(within(reviewWorkspace).getByRole('button', { name: /save artifact from workspace/i })).toBeInTheDocument();
  expect(within(reviewWorkspace).getByText(/build the review with timeframe context/i)).toBeInTheDocument();
});

test('renders checklist and gallery blocks', () => {
  render(
    <TradeArtifactSheet
      open
      trade={{ id: '115', pair: 'BTCUSDT', profitPercent: -1, dateTime: '2025-01-09T09:30:00Z' }}
      blocks={[
        {
          id: '2',
          type: 'checklist',
          payload: { items: [{ id: 'a', text: 'Wait for liquidity sweep', checked: false }] },
        },
        {
          id: '3',
          type: 'gallery',
          payload: {
            columns: 2,
            images: [{ id: 'g1', src: 'data:image/png;base64,AAA', alt: 'Entry screenshot' }],
          },
        },
      ]}
    />,
  );

  expect(screen.getByDisplayValue('Wait for liquidity sweep')).toBeInTheDocument();
  expect(screen.getByAltText('Entry screenshot')).toBeInTheDocument();
});

test('shows a user-safe error when save fails', async () => {
  const user = userEvent.setup();

  render(
    <TradeArtifactSheet
      open
      trade={{ id: '115', pair: 'BTCUSDT', profitPercent: -1, dateTime: '2025-01-09T09:30:00Z' }}
      blocks={[{ id: '1', type: 'timeframe', payload: { label: 'HTF' } }]}
      onSave={vi.fn().mockRejectedValue(new Error('ZodError: payload.0.type invalid'))}
    />,
  );

  await user.click(screen.getByRole('button', { name: 'Save artifact' }));

  expect(screen.getByText('Unable to save trade artifact. Please review block content.')).toBeInTheDocument();
});

test('supports explicit close and save controls inside the review header', async () => {
  const user = userEvent.setup();
  const onSave = vi.fn().mockResolvedValue(undefined);
  const onOpenChange = vi.fn();

  render(
    <TradeArtifactSheet
      open
      trade={{ id: '115', pair: 'BTCUSDT', profitPercent: -1, dateTime: '2025-01-09T09:30:00Z' }}
      blocks={[{ id: '1', type: 'timeframe', payload: { label: 'HTF' } }]}
      onSave={onSave}
      onOpenChange={onOpenChange}
    />,
  );

  await user.click(screen.getByRole('button', { name: /close review/i }));
  expect(onOpenChange).toHaveBeenCalledWith(false);

  await user.click(screen.getByRole('button', { name: 'Save artifact' }));
  expect(screen.getByRole('button', { name: /save artifact from workspace/i })).toBeInTheDocument();
  expect(onSave).toHaveBeenCalledWith([{ id: '1', type: 'timeframe', payload: { label: 'HTF' } }]);
});

test('supports escape close with focus management and focus trap', async () => {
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

        <TradeArtifactSheet
          open={open}
          onOpenChange={setOpen}
          trade={{ id: '115', pair: 'BTCUSDT', profitPercent: -1, dateTime: '2025-01-09T09:30:00Z' }}
          blocks={[{ id: '1', type: 'timeframe', payload: { label: 'HTF' } }]}
        />
      </div>
    );
  }

  render(<Harness />);

  const openButton = screen.getByRole('button', { name: /open artifact/i });
  await user.click(openButton);

  const dialog = screen.getByRole('dialog');
  expect(screen.getByRole('button', { name: /close/i })).toHaveFocus();

  await user.keyboard('{Shift>}{Tab}{/Shift}');
  expect(dialog).toContainElement(document.activeElement as HTMLElement);

  await user.keyboard('{Escape}');
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(openButton).toHaveFocus();
});

test('shows upload error for files larger than per-file limit', async () => {
  const user = userEvent.setup();
  const { container } = render(
    <TradeArtifactSheet
      open
      trade={{ id: '115', pair: 'BTCUSDT', profitPercent: -1, dateTime: '2025-01-09T09:30:00Z' }}
      blocks={[]}
    />,
  );

  const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
  const oversized = new File([new Uint8Array(3 * 1024 * 1024 + 1)], 'too-big.png', { type: 'image/png' });

  await user.upload(fileInput, oversized);

  expect(screen.getByText(/3MB/i)).toBeInTheDocument();
  expect(screen.getByText(/8MB/i)).toBeInTheDocument();
});

test('shows upload error when FileReader fails', async () => {
  const user = userEvent.setup();
  const OriginalFileReader = globalThis.FileReader;

  class FailingFileReader {
    result: string | ArrayBuffer | null = null;
    error: Error | null = new Error('reader failed');
    onload: ((this: FileReader, event: ProgressEvent<FileReader>) => void) | null = null;
    onerror: ((this: FileReader, event: ProgressEvent<FileReader>) => void) | null = null;

    readAsDataURL() {
      this.onerror?.call(this as unknown as FileReader, new ProgressEvent('error') as unknown as ProgressEvent<FileReader>);
    }
  }

  vi.stubGlobal('FileReader', FailingFileReader as unknown as typeof FileReader);

  try {
    const { container } = render(
      <TradeArtifactSheet
        open
        trade={{ id: '115', pair: 'BTCUSDT', profitPercent: -1, dateTime: '2025-01-09T09:30:00Z' }}
        blocks={[]}
      />,
    );

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const valid = new File([new Uint8Array(128)], 'ok.png', { type: 'image/png' });

    await user.upload(fileInput, valid);

    expect(screen.getByText(/3MB/i)).toBeInTheDocument();
    expect(screen.getByText(/8MB/i)).toBeInTheDocument();
  } finally {
    vi.stubGlobal('FileReader', OriginalFileReader);
  }
});
