import { render, screen } from '@testing-library/react';

import { TradeArtifactSheet } from '@/components/artifact/trade-artifact-sheet';

test('renders a trade artifact with freeform blocks and timeframe chips', () => {
  render(
    <TradeArtifactSheet
      open
      trade={{ id: '115', pair: 'BTCUSDT', profitPercent: -1, dateTime: '2025-01-09T09:30:00Z' }}
      blocks={[{ id: '1', type: 'timeframe', payload: { label: 'HTF' } }]}
    />,
  );

  expect(screen.getByText('BTCUSDT')).toBeInTheDocument();
  expect(screen.getByText('HTF')).toBeInTheDocument();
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
