import { z } from 'zod';

const twoDigits = (value: number) => String(value).padStart(2, '0');

export function formatDateTimeInput(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.valueOf())) {
    return '';
  }

  return `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())} ${twoDigits(date.getHours())}:${twoDigits(date.getMinutes())}`;
}

export function parseDateTimeInput(value: string) {
  const trimmed = value.trim().replace('T', ' ');
  const match = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})$/);

  if (match) {
    const [, year, month, day, hour, minute] = match;
    const date = new Date(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute), 0, 0);

    if (!Number.isNaN(date.valueOf())) {
      return date.toISOString();
    }
  }

  const parsed = new Date(trimmed);

  if (Number.isNaN(parsed.valueOf())) {
    throw new Error('Invalid date & time');
  }

  return parsed.toISOString();
}

export function parseMistakesInput(value: string) {
  return Array.from(
    new Set(
      value
        .split(/[\n,]/)
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  );
}

export const tradeSchema = z.object({
  id: z.number().int().positive().optional(),
  dateTimeIso: z.string().min(1),
  pair: z.string().trim().min(1),
  setup: z.string().trim().default(''),
  position: z.enum(['LONG', 'SHORT']),
  riskPercent: z.coerce.number(),
  rrRatio: z.coerce.number(),
  followPlan: z.coerce.boolean().default(false),
  isWin: z.coerce.boolean().default(false),
  profitPercent: z.coerce.number().default(0),
  mistakes: z.array(z.string().trim().min(1)).default([]),
});

export type TradeRecord = z.infer<typeof tradeSchema>;
