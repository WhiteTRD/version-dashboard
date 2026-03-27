# Trading Journal Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a desktop-first personal trading journal with fast manual trade entry, a freeform trade artifact overlay, setup galleries, and analytics derived from the main ledger.

**Architecture:** Build the app as a local-first Next.js application with a single normalized SQLite database accessed through Prisma. Keep the system split into four slices: application shell, trade ledger, artifact editor, and derived analytics. Centralize all derived metrics in server-side query helpers so Journal, Analytics, Setups, and Positions render from one source of truth.

**Tech Stack:** Next.js App Router, React, TypeScript, Tailwind CSS, shadcn/ui, TanStack Table, TipTap, Prisma + SQLite, Zod, Vitest, React Testing Library, Playwright

---

### Task 1: Bootstrap the app shell and test harness

**Files:**
- Create: `package.json`
- Create: `next.config.ts`
- Create: `tsconfig.json`
- Create: `tailwind.config.ts`
- Create: `postcss.config.js`
- Create: `src/app/layout.tsx`
- Create: `src/app/page.tsx`
- Create: `src/app/globals.css`
- Create: `src/components/app-shell.tsx`
- Create: `vitest.config.ts`
- Create: `tests/app-shell.test.tsx`

**Step 1: Write the failing test**

```tsx
import { render, screen } from '@testing-library/react';
import { AppShell } from '@/components/app-shell';

test('renders primary navigation items', () => {
  render(<AppShell>Journal</AppShell>);
  expect(screen.getByText('Journal')).toBeInTheDocument();
  expect(screen.getByText('Analytics')).toBeInTheDocument();
  expect(screen.getByText('Setups')).toBeInTheDocument();
  expect(screen.getByText('Positions')).toBeInTheDocument();
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm vitest tests/app-shell.test.tsx`

Expected: FAIL with missing module or component errors.

**Step 3: Write minimal implementation**

```tsx
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <nav>
        <a>Journal</a>
        <a>Analytics</a>
        <a>Setups</a>
        <a>Positions</a>
      </nav>
      <main>{children}</main>
    </div>
  );
}
```

**Step 4: Run test to verify it passes**

Run: `pnpm vitest tests/app-shell.test.tsx`

Expected: PASS.

**Step 5: Commit**

```bash
git add package.json next.config.ts tsconfig.json tailwind.config.ts postcss.config.js src/app/layout.tsx src/app/page.tsx src/app/globals.css src/components/app-shell.tsx vitest.config.ts tests/app-shell.test.tsx
git commit -m "feat: bootstrap trading journal shell"
```

### Task 2: Define the data model and persistence layer

**Files:**
- Create: `prisma/schema.prisma`
- Create: `src/lib/db.ts`
- Create: `src/lib/repositories/trades-repository.ts`
- Create: `src/lib/repositories/setups-repository.ts`
- Create: `tests/trades-repository.test.ts`

**Step 1: Write the failing test**

```ts
import { summarizePositions } from '@/lib/repositories/trades-repository';

test('summarizes long and short trades separately', () => {
  const summary = summarizePositions([
    { position: 'LONG', rrRatio: 2.2, profitPercent: 1.8, followPlan: true, isWin: true },
    { position: 'SHORT', rrRatio: -1, profitPercent: -1, followPlan: false, isWin: false },
  ]);

  expect(summary.long.tradeAmount).toBe(1);
  expect(summary.short.tradeAmount).toBe(1);
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm vitest tests/trades-repository.test.ts`

Expected: FAIL because the repository helpers do not exist.

**Step 3: Write minimal implementation**

```ts
export function summarizePositions(trades: Array<any>) {
  const base = { tradeAmount: 0, winRate: 0, followPlanCount: 0, sumRR: 0, profitPercent: 0 };
  return {
    long: { ...base },
    short: { ...base },
  };
}
```

Then replace the placeholder with a real Prisma-backed model for:

- `Trade`
- `TradeArtifact`
- `TradeArtifactBlock`
- `Setup`
- `Mistake`

**Step 4: Run test to verify it passes**

Run: `pnpm vitest tests/trades-repository.test.ts`

Expected: PASS with real aggregation logic.

**Step 5: Commit**

```bash
git add prisma/schema.prisma src/lib/db.ts src/lib/repositories/trades-repository.ts src/lib/repositories/setups-repository.ts tests/trades-repository.test.ts
git commit -m "feat: add journal data model"
```

### Task 3: Build the Journal page and quick stats strip

**Files:**
- Create: `src/app/journal/page.tsx`
- Create: `src/components/journal/journal-page.tsx`
- Create: `src/components/journal/filter-bar.tsx`
- Create: `src/components/journal/quick-stats-strip.tsx`
- Create: `src/components/journal/trades-table.tsx`
- Create: `tests/journal-page.test.tsx`

**Step 1: Write the failing test**

```tsx
import { render, screen } from '@testing-library/react';
import { JournalPage } from '@/components/journal/journal-page';

test('renders the approved trade ledger columns', () => {
  render(<JournalPage trades={[]} stats={{ trades: 0, winRate: 0, avgRR: 0, netProfit: 0, followPlan: 0 }} />);
  expect(screen.getByText('Trade')).toBeInTheDocument();
  expect(screen.getByText('Date & Time')).toBeInTheDocument();
  expect(screen.getByText('Pair')).toBeInTheDocument();
  expect(screen.getByText('Setup')).toBeInTheDocument();
  expect(screen.getByText('Position')).toBeInTheDocument();
  expect(screen.getByText('Risk, %')).toBeInTheDocument();
  expect(screen.getByText('RR ratio')).toBeInTheDocument();
  expect(screen.getByText('Follow plan')).toBeInTheDocument();
  expect(screen.getByText('Win')).toBeInTheDocument();
  expect(screen.getByText('Profit, %')).toBeInTheDocument();
  expect(screen.getByText('Mistakes')).toBeInTheDocument();
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm vitest tests/journal-page.test.tsx`

Expected: FAIL because the Journal screen components are missing.

**Step 3: Write minimal implementation**

```tsx
export function QuickStatsStrip() {
  return <section>{/* Trades, Win rate, Avg RR, Net profit %, Follow-plan % */}</section>;
}

export function TradesTable() {
  return <table>{/* approved columns */}</table>;
}
```

Then expand to:

- dense desktop layout
- sortable columns
- filter bar
- stats strip above the table
- row hover state

**Step 4: Run test to verify it passes**

Run: `pnpm vitest tests/journal-page.test.tsx`

Expected: PASS.

**Step 5: Commit**

```bash
git add src/app/journal/page.tsx src/components/journal/journal-page.tsx src/components/journal/filter-bar.tsx src/components/journal/quick-stats-strip.tsx src/components/journal/trades-table.tsx tests/journal-page.test.tsx
git commit -m "feat: add journal ledger screen"
```

### Task 4: Add quick trade create and edit flow

**Files:**
- Create: `src/components/journal/trade-form-dialog.tsx`
- Create: `src/lib/validation/trade-schema.ts`
- Create: `src/app/actions/save-trade.ts`
- Create: `tests/trade-form-dialog.test.tsx`

**Step 1: Write the failing test**

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TradeFormDialog } from '@/components/journal/trade-form-dialog';

test('submits the required quick-entry fields', async () => {
  const user = userEvent.setup();
  const onSubmit = vi.fn();

  render(<TradeFormDialog open onSubmit={onSubmit} />);

  await user.type(screen.getByLabelText('Date & Time'), '2026-03-27 09:30');
  await user.type(screen.getByLabelText('Pair'), 'BTCUSDT');
  await user.click(screen.getByLabelText('Long'));
  await user.type(screen.getByLabelText('Risk, %'), '1');
  await user.type(screen.getByLabelText('RR ratio'), '2.2');
  await user.click(screen.getByText('Save trade'));

  expect(onSubmit).toHaveBeenCalled();
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm vitest tests/trade-form-dialog.test.tsx`

Expected: FAIL because the form dialog and validation are missing.

**Step 3: Write minimal implementation**

```tsx
export const tradeSchema = z.object({
  dateTime: z.string().min(1),
  pair: z.string().min(1),
  position: z.enum(['LONG', 'SHORT']),
  riskPercent: z.coerce.number(),
  rrRatio: z.coerce.number(),
});
```

Then add the full required fields:

- Trade id or auto-number
- Date & Time
- Pair
- Setup
- Position
- Risk %
- RR ratio
- Follow plan
- Win
- Profit %
- Mistakes

**Step 4: Run test to verify it passes**

Run: `pnpm vitest tests/trade-form-dialog.test.tsx`

Expected: PASS.

**Step 5: Commit**

```bash
git add src/components/journal/trade-form-dialog.tsx src/lib/validation/trade-schema.ts src/app/actions/save-trade.ts tests/trade-form-dialog.test.tsx
git commit -m "feat: add quick trade entry flow"
```

### Task 5: Build the freeform trade artifact overlay

**Files:**
- Create: `src/components/artifact/trade-artifact-sheet.tsx`
- Create: `src/components/artifact/trade-artifact-editor.tsx`
- Create: `src/components/artifact/timeframe-chip.tsx`
- Create: `src/components/artifact/artifact-toolbar.tsx`
- Create: `src/app/actions/save-artifact.ts`
- Create: `tests/trade-artifact-sheet.test.tsx`

**Step 1: Write the failing test**

```tsx
import { render, screen } from '@testing-library/react';
import { TradeArtifactSheet } from '@/components/artifact/trade-artifact-sheet';

test('renders a trade artifact with freeform blocks and timeframe chips', () => {
  render(
    <TradeArtifactSheet
      open
      trade={{ id: '115', pair: 'BTCUSDT', profitPercent: -1, dateTime: '2025-01-09T09:30:00Z' }}
      blocks={[{ id: '1', type: 'timeframe', payload: { label: 'HTF' } }]}
    />
  );

  expect(screen.getByText('BTCUSDT')).toBeInTheDocument();
  expect(screen.getByText('HTF')).toBeInTheDocument();
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm vitest tests/trade-artifact-sheet.test.tsx`

Expected: FAIL because the overlay and editor do not exist.

**Step 3: Write minimal implementation**

```tsx
export function TradeArtifactSheet({ trade, blocks }: any) {
  return (
    <aside>
      <header>{trade.pair}</header>
      <div>{blocks.map((block: any) => <div key={block.id}>{block.payload.label}</div>)}</div>
    </aside>
  );
}
```

Then expand to:

- sticky sheet header
- TipTap editor
- block toolbar
- image upload
- gallery blocks
- checklist blocks
- callouts and dividers

**Step 4: Run test to verify it passes**

Run: `pnpm vitest tests/trade-artifact-sheet.test.tsx`

Expected: PASS.

**Step 5: Commit**

```bash
git add src/components/artifact/trade-artifact-sheet.tsx src/components/artifact/trade-artifact-editor.tsx src/components/artifact/timeframe-chip.tsx src/components/artifact/artifact-toolbar.tsx src/app/actions/save-artifact.ts tests/trade-artifact-sheet.test.tsx
git commit -m "feat: add trade artifact overlay"
```

### Task 6: Build the Setups gallery and setup stats

**Files:**
- Create: `src/app/setups/page.tsx`
- Create: `src/components/setups/setup-gallery.tsx`
- Create: `src/components/setups/setup-card.tsx`
- Create: `src/components/setups/setup-stats-table.tsx`
- Create: `tests/setup-gallery.test.tsx`

**Step 1: Write the failing test**

```tsx
import { render, screen } from '@testing-library/react';
import { SetupGallery } from '@/components/setups/setup-gallery';

test('renders setup cards and a create-new card', () => {
  render(<SetupGallery setups={[{ id: 's1', name: 'Setup#1' }]} />);
  expect(screen.getByText('Setup#1')).toBeInTheDocument();
  expect(screen.getByText('+ New setup')).toBeInTheDocument();
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm vitest tests/setup-gallery.test.tsx`

Expected: FAIL because setup gallery components are missing.

**Step 3: Write minimal implementation**

```tsx
export function SetupGallery({ setups }: { setups: Array<{ id: string; name: string }> }) {
  return (
    <div>
      {setups.map((setup) => <article key={setup.id}>{setup.name}</article>)}
      <article>+ New setup</article>
    </div>
  );
}
```

Then expand to:

- `Setups` tab
- `Stats` tab
- card previews
- setup-level derived metrics

**Step 4: Run test to verify it passes**

Run: `pnpm vitest tests/setup-gallery.test.tsx`

Expected: PASS.

**Step 5: Commit**

```bash
git add src/app/setups/page.tsx src/components/setups/setup-gallery.tsx src/components/setups/setup-card.tsx src/components/setups/setup-stats-table.tsx tests/setup-gallery.test.tsx
git commit -m "feat: add setups workspace"
```

### Task 7: Add Analytics and Positions views from shared queries

**Files:**
- Create: `src/app/analytics/page.tsx`
- Create: `src/app/positions/page.tsx`
- Create: `src/components/analytics/overview-cards.tsx`
- Create: `src/components/analytics/equity-chart.tsx`
- Create: `src/components/analytics/positions-stats-table.tsx`
- Create: `src/components/analytics/mistakes-breakdown.tsx`
- Create: `src/lib/repositories/analytics-repository.ts`
- Create: `tests/analytics-repository.test.ts`
- Create: `tests/positions-stats-table.test.tsx`

**Step 1: Write the failing tests**

```ts
import { summarizeOverview } from '@/lib/repositories/analytics-repository';

test('derives top-level metrics from trades', () => {
  const result = summarizeOverview([
    { rrRatio: 2.2, profitPercent: 1.8, followPlan: true, isWin: true },
    { rrRatio: -1, profitPercent: -1, followPlan: false, isWin: false },
  ]);

  expect(result.totalTrades).toBe(2);
  expect(result.winRate).toBe(50);
});
```

```tsx
import { render, screen } from '@testing-library/react';
import { PositionsStatsTable } from '@/components/analytics/positions-stats-table';

test('renders long and short position analytics', () => {
  render(<PositionsStatsTable rows={[{ position: 'Long' }, { position: 'Short' }]} />);
  expect(screen.getByText('Long')).toBeInTheDocument();
  expect(screen.getByText('Short')).toBeInTheDocument();
});
```

**Step 2: Run tests to verify they fail**

Run: `pnpm vitest tests/analytics-repository.test.ts tests/positions-stats-table.test.tsx`

Expected: FAIL because analytics helpers and UI do not exist.

**Step 3: Write minimal implementation**

```ts
export function summarizeOverview(trades: Array<any>) {
  return {
    totalTrades: trades.length,
    winRate: 0,
    avgRR: 0,
    netProfitPercent: 0,
    followPlanRate: 0,
  };
}
```

Then expand to:

- overview cards
- equity chart
- positions stats
- mistakes breakdown
- setup performance
- shared analytics queries

**Step 4: Run tests to verify they pass**

Run: `pnpm vitest tests/analytics-repository.test.ts tests/positions-stats-table.test.tsx`

Expected: PASS.

**Step 5: Commit**

```bash
git add src/app/analytics/page.tsx src/app/positions/page.tsx src/components/analytics/overview-cards.tsx src/components/analytics/equity-chart.tsx src/components/analytics/positions-stats-table.tsx src/components/analytics/mistakes-breakdown.tsx src/lib/repositories/analytics-repository.ts tests/analytics-repository.test.ts tests/positions-stats-table.test.tsx
git commit -m "feat: add analytics and positions views"
```

### Task 8: Add polish, routing defaults, and end-to-end confidence

**Files:**
- Modify: `src/app/page.tsx`
- Create: `tests/e2e/journal.spec.ts`
- Create: `playwright.config.ts`
- Modify: `src/app/globals.css`

**Step 1: Write the failing end-to-end test**

```ts
import { test, expect } from '@playwright/test';

test('user can open the journal and inspect a trade artifact', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Journal')).toBeVisible();
  await page.getByRole('row').nth(1).click();
  await expect(page.getByText('Trade Artifact')).toBeVisible();
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm playwright test tests/e2e/journal.spec.ts`

Expected: FAIL because final routing and interaction wiring are incomplete.

**Step 3: Write minimal implementation**

```tsx
export default function HomePage() {
  redirect('/journal');
}
```

Then finish:

- landing redirect
- final layout polish
- artifact open / close interaction
- empty states
- keyboard and hover states

**Step 4: Run test to verify it passes**

Run: `pnpm playwright test tests/e2e/journal.spec.ts`

Expected: PASS.

**Step 5: Commit**

```bash
git add src/app/page.tsx src/app/globals.css tests/e2e/journal.spec.ts playwright.config.ts
git commit -m "feat: finalize trading journal experience"
```

## Notes for Execution

- Keep v1 local-first. Do not add auth, cloud sync, or broker integrations.
- Do not build a full Notion clone. Only ship the block types defined in the design doc.
- Keep all metrics derived from shared repository helpers. Do not duplicate formulas in UI components.
- Preserve desktop density. Do not spend time on mobile layout beyond graceful overflow handling.
- Keep filters and quick entry fast. That is the core value of the product.
