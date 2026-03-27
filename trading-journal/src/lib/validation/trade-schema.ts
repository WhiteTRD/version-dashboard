import { z } from 'zod';

const twoDigits = (value: number) => String(value).padStart(2, '0');

const requiredNumberField = z.preprocess(
  (value) => (typeof value === 'string' ? value.trim() : value),
  z.union([z.string().min(1), z.number()]).transform((value, ctx) => {
    const parsed = typeof value === 'number' ? value : Number(value);

    if (!Number.isFinite(parsed)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Must be a number',
      });
      return z.NEVER;
    }

    return parsed;
  }),
);

const dateTimePattern = /^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})$/;

export function formatDateTimeInput(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.valueOf())) {
    return '';
  }

  return `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())} ${twoDigits(date.getHours())}:${twoDigits(date.getMinutes())}`;
}

export function parseDateTimeInput(value: string) {
  const trimmed = value.trim().replace('T', ' ');
  const match = trimmed.match(dateTimePattern);

  if (match) {
    const [, year, month, day, hour, minute] = match;
    const normalized = {
      year: Number(year),
      month: Number(month),
      day: Number(day),
      hour: Number(hour),
      minute: Number(minute),
    };

    if (
      normalized.month < 1 ||
      normalized.month > 12 ||
      normalized.day < 1 ||
      normalized.day > 31 ||
      normalized.hour < 0 ||
      normalized.hour > 23 ||
      normalized.minute < 0 ||
      normalized.minute > 59
    ) {
      throw new Error('Invalid date & time');
    }

    const date = new Date(
      normalized.year,
      normalized.month - 1,
      normalized.day,
      normalized.hour,
      normalized.minute,
      0,
      0,
    );

    if (!Number.isNaN(date.valueOf())) {
      const isSameLocalDate =
        date.getFullYear() === normalized.year &&
        date.getMonth() === normalized.month - 1 &&
        date.getDate() === normalized.day &&
        date.getHours() === normalized.hour &&
        date.getMinutes() === normalized.minute;

      if (!isSameLocalDate) {
        throw new Error('Invalid date & time');
      }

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
  dateTimeIso: z
    .string()
    .trim()
    .min(1)
    .transform((value, ctx) => {
      try {
        return parseDateTimeInput(value);
      } catch {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Enter a valid date & time',
        });
        return z.NEVER;
      }
    }),
  pair: z.string().trim().min(1),
  setup: z.string().trim().default(''),
  position: z.enum(['LONG', 'SHORT']),
  riskPercent: requiredNumberField,
  rrRatio: requiredNumberField,
  followPlan: z.coerce.boolean().default(false),
  isWin: z.coerce.boolean().default(false),
  profitPercent: z.coerce.number().default(0),
  mistakes: z.array(z.string().trim().min(1)).default([]),
});

export type TradeRecord = z.infer<typeof tradeSchema>;
