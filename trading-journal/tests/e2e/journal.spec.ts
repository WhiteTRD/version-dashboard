import { execSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { PrismaClient } from '@prisma/client';
import { test, expect } from '@playwright/test';

const prisma = new PrismaClient();
let seededTradeId: number | null = null;
let seededSetupName = '';
let seededMistakeName = '';

test.beforeAll(() => {
  mkdirSync('prisma', { recursive: true });
  writeFileSync(join('prisma', 'dev.db'), '', { flag: 'a' });
  execSync('pnpm prisma db push --skip-generate', { stdio: 'pipe' });
});

test.afterAll(async () => {
  await prisma.$disconnect();
});

test.beforeEach(async () => {
  const suffix = randomUUID().slice(0, 8);
  seededSetupName = `E2E Setup ${suffix}`;
  seededMistakeName = `E2E Mistake ${suffix}`;

  const trade = await prisma.trade.create({
    data: {
      dateTime: new Date('2026-03-25T09:30:00Z'),
      pair: 'BTCUSDT',
      position: 'LONG',
      riskPercent: 1,
      rrRatio: 2.1,
      followPlan: true,
      isWin: true,
      profitPercent: 2.1,
      setup: {
        create: {
          name: seededSetupName,
        },
      },
      mistakes: {
        create: [
          {
            name: seededMistakeName,
          },
        ],
      },
      artifact: {
        create: {
          blocks: {
            create: [
              {
                type: 'timeframe',
                payload: { label: 'HTF' },
                sortOrder: 0,
              },
            ],
          },
        },
      },
    },
  });

  seededTradeId = trade.id;
});

test.afterEach(async () => {
  if (seededTradeId !== null) {
    await prisma.trade.deleteMany({
      where: {
        id: seededTradeId,
      },
    });
  }

  await prisma.setup.deleteMany({
    where: {
      name: seededSetupName,
    },
  });

  await prisma.mistake.deleteMany({
    where: {
      name: seededMistakeName,
    },
  });
});

test('user can open the journal and inspect a trade artifact', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/journal$/);
  await expect(page.getByText('Journal').first()).toBeVisible();
  await page.getByRole('row').nth(1).click();
  await expect(page.getByRole('region', { name: 'Trade inspector' })).toContainText(`Trade ${seededTradeId}`);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('button', { name: `Open review for trade ${seededTradeId}` }).click();
  await expect(page.getByText('Trade Artifact')).toBeVisible();
});
