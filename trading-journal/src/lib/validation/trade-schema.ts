import { z } from 'zod';

const twoDigits = (value: number) => String(value).padStart(2, '0');

const requiredTextField = z.string().trim().min(1);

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

const dateTimePattern = /^(\d{4})-(\d{2})-(\d{2})(?:[ T])(\d{2}):(\d{2})$/;

export function formatDateTimeInput(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.valueOf())) {
    return '';
  }

  return `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())} ${twoDigits(date.getHours())}:${twoDigits(date.getMinutes())}`;
}

export function parseDateTimeInput(value: string) {
  const trimmed = value.trim();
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

  throw new Error('Invalid date & time');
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

const isoDateTimeSchema = z
  .string()
  .trim()
  .min(1)
  .refine((value) => {
    const parsed = new Date(value);
    return !Number.isNaN(parsed.valueOf()) && parsed.toISOString() === value;
  }, 'Enter a valid date & time');

export const tradeSubmissionSchema = z.object({
  id: z.number().int().positive().optional(),
  dateTimeIso: isoDateTimeSchema,
  pair: requiredTextField,
  setup: z.string().trim().default(''),
  position: z.enum(['LONG', 'SHORT']),
  riskPercent: requiredNumberField,
  rrRatio: requiredNumberField,
  followPlan: z.boolean().default(false),
  isWin: z.boolean().default(false),
  profitPercent: z.number().default(0),
  mistakes: z.array(z.string().trim().min(1)).default([]),
});

export type TradeSubmission = z.infer<typeof tradeSubmissionSchema>;

type RawTradeFormInput = {
  id?: string | number;
  dateTime: string;
  pair: string;
  setup: string;
  position: 'LONG' | 'SHORT';
  riskPercent: string | number;
  rrRatio: string | number;
  followPlan: boolean;
  isWin: boolean;
  profitPercent: string | number;
  mistakes: string;
};

export function normalizeTradeFormInput(input: RawTradeFormInput) {
  return tradeSubmissionSchema.parse({
    id: input.id === undefined || input.id === '' ? undefined : Number(input.id),
    dateTimeIso: parseDateTimeInput(input.dateTime),
    pair: input.pair.trim(),
    setup: input.setup.trim(),
    position: input.position,
    riskPercent: input.riskPercent,
    rrRatio: input.rrRatio,
    followPlan: input.followPlan,
    isWin: input.isWin,
    profitPercent: input.profitPercent === '' ? 0 : Number(input.profitPercent),
    mistakes: parseMistakesInput(input.mistakes),
  });
}

export type TradeRecord = TradeSubmission;
