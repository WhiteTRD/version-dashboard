import { expect, test } from 'vitest';

import {
  normalizeTradeFormInput,
  parseDateTimeInput,
  tradeSubmissionSchema,
} from '@/lib/validation/trade-schema';

test('normalizes the quick-entry payload into ISO and numeric values', () => {
  const result = normalizeTradeFormInput({
    dateTime: '2026-03-27 09:30',
    pair: 'BTCUSDT',
    setup: 'Setup#3',
    position: 'LONG',
    riskPercent: '1',
    rrRatio: '2.2',
    followPlan: true,
    isWin: false,
    profitPercent: '1.8',
    mistakes: 'Lost of context',
  });

  expect(result.dateTimeIso).toBe(new Date(2026, 2, 27, 9, 30).toISOString());
  expect(result.riskPercent).toBe(1);
  expect(result.rrRatio).toBe(2.2);
  expect(result.profitPercent).toBe(1.8);
});

test('rejects missing required numeric fields', () => {
  expect(() =>
    normalizeTradeFormInput({
      dateTime: '2026-03-27 09:30',
      pair: 'BTCUSDT',
      setup: 'Setup#3',
      position: 'LONG',
    riskPercent: '',
    rrRatio: '',
    followPlan: true,
    isWin: false,
      profitPercent: '0',
      mistakes: '',
    }),
  ).toThrow();
});

test('accepts a persisted ISO payload shape', () => {
  const result = tradeSubmissionSchema.parse({
    dateTimeIso: new Date(2026, 2, 27, 9, 30).toISOString(),
    pair: 'BTCUSDT',
    setup: 'Setup#3',
    position: 'LONG',
    riskPercent: 1,
    rrRatio: 2.2,
    followPlan: true,
    isWin: false,
    profitPercent: 0,
    mistakes: [],
  });

  expect(result.dateTimeIso).toBe(new Date(2026, 2, 27, 9, 30).toISOString());
});

test('rejects impossible datetime values', () => {
  expect(() => normalizeTradeFormInput({
    dateTime: '2026-02-31 09:30',
    pair: 'BTCUSDT',
    setup: 'Setup#3',
    position: 'LONG',
    riskPercent: '1',
    rrRatio: '2.2',
    followPlan: true,
    isWin: false,
    profitPercent: '0',
    mistakes: '',
  })).toThrow('Invalid date & time');
});

test('rejects date-only datetime input', () => {
  expect(() => parseDateTimeInput('2026-03-27')).toThrow('Invalid date & time');
});

test('rejects free-form datetime input', () => {
  expect(() => parseDateTimeInput('March 27, 2026 9:30 AM')).toThrow('Invalid date & time');
});
