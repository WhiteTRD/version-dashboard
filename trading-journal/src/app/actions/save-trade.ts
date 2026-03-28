'use server';

import { revalidatePath } from 'next/cache';

import { db } from '@/lib/db';
import { tradeSubmissionSchema } from '@/lib/validation/trade-schema';

export async function saveTrade(input: unknown) {
  const trade = tradeSubmissionSchema.parse(input);

  const setupName = trade.setup.trim();
  const mistakeNames = trade.mistakes.map((mistake) => mistake.trim()).filter(Boolean);

  const savedTrade = await db.$transaction(async (tx) => {
    const setupRecord = setupName
      ? await tx.setup.upsert({
          where: { name: setupName },
          update: {},
          create: { name: setupName },
        })
      : null;
    const mistakeRecords = await Promise.all(
      mistakeNames.map((mistake) =>
        tx.mistake.upsert({
          where: { name: mistake },
          update: {},
          create: { name: mistake },
        }),
      ),
    );

    const commonData = {
      dateTime: new Date(trade.dateTimeIso),
      pair: trade.pair.trim().toUpperCase(),
      position: trade.position,
      riskPercent: trade.riskPercent,
      rrRatio: trade.rrRatio,
      followPlan: trade.followPlan,
      isWin: trade.isWin,
      profitPercent: trade.profitPercent,
      ...(setupRecord
        ? { setup: { connect: { id: setupRecord.id } } }
        : trade.id
          ? { setup: { disconnect: true } }
          : {}),
    };

    const relationData =
      trade.id && trade.id > 0
        ? { mistakes: { set: mistakeRecords.map((mistake) => ({ id: mistake.id })) } }
        : mistakeRecords.length > 0
          ? { mistakes: { connect: mistakeRecords.map((mistake) => ({ id: mistake.id })) } }
          : {};

    return trade.id
      ? await tx.trade.update({
          where: { id: trade.id },
          data: {
            ...commonData,
            ...relationData,
          },
        })
      : await tx.trade.create({
          data: {
            ...commonData,
            ...relationData,
          },
        });
  });

  revalidatePath('/journal');

  return savedTrade;
}
