import { execSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { PrismaClient } from '@prisma/client';
import { test, expect } from '@playwright/test';

const prisma = new PrismaClient();
let createdPair = '';
let createdSetupName = '';
let createdMistakeName = '';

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
  createdPair = `E2EPAIR${suffix.toUpperCase()}`;
  createdSetupName = `E2E Setup ${suffix}`;
  createdMistakeName = `E2E Mistake ${suffix}`;
});

test.afterEach(async () => {
  await prisma.trade.deleteMany({
    where: {
      pair: createdPair,
    },
  });

  await prisma.setup.deleteMany({
    where: {
      name: createdSetupName,
    },
  });

  await prisma.mistake.deleteMany({
    where: {
      name: createdMistakeName,
    },
  });
});

test('user can create a trade from the docked panel and save a review artifact', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/journal$/);
  await expect(page.getByRole('heading', { name: 'Trade blotter workspace' })).toBeVisible();

  await page.getByRole('button', { name: /\+ new trade/i }).click();
  const tradeEntry = page.getByRole('region', { name: /trade entry/i });
  await expect(tradeEntry).toBeVisible();

  await tradeEntry.getByLabel('Date & Time').fill('2026-03-28 09:30');
  await tradeEntry.getByLabel('Pair').fill(createdPair);
  await tradeEntry.getByLabel('Setup').fill(createdSetupName);
  await tradeEntry.locator('label', { hasText: 'Short' }).click();
  await tradeEntry.getByLabel('Risk, %').fill('1');
  await tradeEntry.getByLabel('RR ratio').fill('2.4');
  await tradeEntry.getByLabel('Profit, %').fill('2.4');
  await tradeEntry.getByRole('checkbox', { name: 'Follow plan' }).check();
  await tradeEntry.getByRole('checkbox', { name: 'Win' }).check();
  await tradeEntry.getByLabel('Mistakes').fill(createdMistakeName);
  await tradeEntry.getByRole('button', { name: 'Save trade' }).click();

  await expect(tradeEntry).toHaveCount(0);

  const createdRow = page.getByRole('row', { name: new RegExp(createdPair, 'i') });
  await expect(createdRow).toBeVisible();
  await createdRow.click();

  const inspector = page.getByRole('region', { name: 'Trade inspector' });
  await expect(inspector).toContainText(createdPair);
  await expect(inspector.getByRole('heading', { level: 2 })).toContainText(/^Trade \d+$/);

  await page.getByRole('button', { name: /open review for trade \d+/i }).click();
  await expect(page.getByRole('dialog', { name: createdPair })).toBeVisible();

  await page.getByRole('button', { name: /\+ timeframe chip/i }).click();
  await page.getByPlaceholder('HTF').fill('HTF');
  await page.getByRole('button', { name: 'Save artifact' }).first().click();
  await page.getByRole('button', { name: /close review/i }).click();
  await expect(page.getByRole('dialog', { name: createdPair })).toHaveCount(0);

  await page.reload();
  const reloadedRow = page.getByRole('row', { name: new RegExp(createdPair, 'i') });
  await expect(reloadedRow).toBeVisible();
  await reloadedRow.getByRole('button', { name: /open artifact for trade \d+/i }).click();
  await expect(page.getByRole('dialog', { name: createdPair })).toBeVisible();
  await expect(page.getByText('HTF').first()).toBeVisible();
});
