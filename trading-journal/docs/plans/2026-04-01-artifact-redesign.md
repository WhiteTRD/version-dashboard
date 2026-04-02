# Artifact-First Redesign Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace the current mixed inspector/editor UX with a unified artifact-first system for trades, setups, and pairs, using real `shadcn/ui` and `shadcnblocks` as the visual and structural base.

**Architecture:** Keep top-level sections as routes, but drive entity details and create flows from URL-backed artifact overlays. Build one shared artifact dialog shell on top of `shadcn/ui Dialog`, then compose trade, setup, and pair artifacts inside it while registry pages stay visible underneath. Use `shadcnblocks` for the registry/table, dashboard, and quick-view foundations before adapting them to the trading-journal domain.

**Tech Stack:** Next.js 14 App Router, React 18, Tailwind CSS v3, Vitest, Playwright, Prisma, `shadcn/ui`, `shadcnblocks`, TanStack Table.

---

### Task 1: Bootstrap `shadcn/ui` for the existing app

**Files:**
- Create: `components.json`
- Create: `src/lib/utils.ts`
- Create: `src/components/ui/*` via CLI
- Modify: `package.json`
- Modify: `pnpm-lock.yaml`
- Modify: `tailwind.config.ts`
- Modify: `src/app/globals.css`

**Step 1: Initialize `shadcn/ui` for the current Next.js app**

Run:

```bash
pnpm dlx shadcn@latest init -t next -d
```

Expected:

- `components.json` created
- `src/lib/utils.ts` created
- `shadcn`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`, and `tw-animate-css` wired in

**Step 2: Add the primitives required by the artifact system**

Run:

```bash
pnpm dlx shadcn@latest add button badge dialog drawer tabs scroll-area separator input textarea select checkbox form alert skeleton card dropdown-menu table sheet sidebar carousel
```

Expected:

- `src/components/ui/*` generated
- project still uses `@/*` aliases that resolve to `src/*`

**Step 3: Merge theme tokens into the existing desk stylesheet without deleting product-specific tokens yet**

Keep the current trading tokens, but add `shadcn/ui` variables and animation import so both systems can coexist during migration:

```css
@import "tw-animate-css";

:root {
  --background: 222 47% 4%;
  --foreground: 210 40% 96%;
  --card: 222 47% 7%;
  --card-foreground: 210 40% 96%;
  --popover: 222 47% 7%;
  --popover-foreground: 210 40% 96%;
  --primary: 160 100% 78%;
  --primary-foreground: 222 47% 7%;
  --muted: 217 24% 14%;
  --muted-foreground: 215 20% 65%;
  --border: 215 22% 22%;
  --input: 215 22% 22%;
  --ring: 160 100% 78%;
  --radius: 1rem;
}
```

Do not remove the existing `--desk-*` variables in this task.

**Step 4: Verify the scaffolding compiles**

Run:

```bash
pnpm test -- --runInBand tests/app-shell.test.tsx
pnpm build
```

Expected:

- tests pass
- build succeeds

**Step 5: Commit**

```bash
git add components.json package.json pnpm-lock.yaml tailwind.config.ts src/app/globals.css src/lib/utils.ts src/components/ui
git commit -m "feat: add shadcn ui foundation"
```

### Task 2: Import real `shadcnblocks` source blocks before adapting them

**Files:**
- Create: CLI-generated block files under `src/components/blocks/**`
- Modify: `package.json`
- Modify: `pnpm-lock.yaml`

**Step 1: Add the source blocks that will anchor the redesign**

Run:

```bash
pnpm dlx shadcn@latest add @shadcnblocks/product-quick-view4
pnpm dlx shadcn@latest add @shadcnblocks/product-specs1
pnpm dlx shadcn@latest add @shadcnblocks/data-table13
pnpm dlx shadcn@latest add @shadcnblocks/dashboard4
```

Expected:

- original block code imported into the app
- any missing registry dependencies added automatically

If `data-table13` or `dashboard4` fails because of registry access, replace it with the nearest licensed `data-table` and `dashboard` block from the same category before writing any custom adaptations. Record the substituted block ID in the commit message.

**Step 2: Inventory the generated block files**

Run:

```bash
rg --files src/components | rg "product-quick-view|product-specs|data-table|dashboard"
```

Expected:

- exact generated file paths are visible for review

**Step 3: Freeze the originals with a clean import-only commit**

Do not customize the imported block files yet. Commit them as-is so later diffs show the real adaptation work clearly.

**Step 4: Run a smoke build**

Run:

```bash
pnpm build
```

Expected:

- build succeeds with the imported blocks present

**Step 5: Commit**

```bash
git add package.json pnpm-lock.yaml src/components/blocks src/components/ui
git commit -m "feat: import shadcnblocks source blocks"
```

### Task 3: Add URL-backed artifact route helpers

**Files:**
- Create: `src/lib/artifact-route.ts`
- Create: `tests/artifact-route.test.ts`
- Modify: `src/app/journal/page.tsx`
- Modify: `src/app/setups/page.tsx`
- Modify: `src/app/pairs/page.tsx`

**Step 1: Write failing tests for route parsing**

Create `tests/artifact-route.test.ts` covering:

- `tradeId` parsing
- `createTrade` parsing
- `setupId` parsing
- `createSetup` parsing
- `pairId` parsing
- `createPair` parsing
- invalid ids falling back to `null`

Test target:

```ts
expect(parseArtifactRoute({ tradeId: "123" })).toEqual({
  tradeId: 123,
  createTrade: false,
  setupId: null,
  createSetup: false,
  pairId: null,
  createPair: false,
})
```

**Step 2: Run the new test and confirm it fails**

Run:

```bash
pnpm test -- tests/artifact-route.test.ts
```

Expected: FAIL because `src/lib/artifact-route.ts` does not exist yet.

**Step 3: Implement the parser and URL mutators**

Create `src/lib/artifact-route.ts` with a small explicit API:

```ts
export type ArtifactRouteState = {
  tradeId: number | null
  createTrade: boolean
  setupId: number | null
  createSetup: boolean
  pairId: number | null
  createPair: boolean
}

export function parseArtifactRoute(
  searchParams: Record<string, string | string[] | undefined>
): ArtifactRouteState

export function nextArtifactSearch(
  current: URLSearchParams,
  patch: Partial<Record<keyof ArtifactRouteState, string | number | boolean | null>>
): string
```

Keep the implementation boring and deterministic. No implicit coercion except numeric id parsing.

**Step 4: Thread parsed route state through the three page routes**

Update each page route so it accepts `searchParams`, parses them on the server, and passes the artifact state into the page component props.

**Step 5: Re-run the focused tests**

Run:

```bash
pnpm test -- tests/artifact-route.test.ts tests/journal-route-page.test.tsx tests/setups-route-page.test.tsx tests/pairs-route-page.test.tsx
```

Expected: PASS after page props and parser are wired.

**Step 6: Commit**

```bash
git add src/lib/artifact-route.ts src/app/journal/page.tsx src/app/setups/page.tsx src/app/pairs/page.tsx tests/artifact-route.test.ts tests/journal-route-page.test.tsx tests/setups-route-page.test.tsx tests/pairs-route-page.test.tsx
git commit -m "feat: add url-backed artifact route state"
```

### Task 4: Build a shared artifact dialog shell on top of `shadcn/ui`

**Files:**
- Create: `src/components/artifact/entity-artifact-dialog.tsx`
- Create: `src/components/artifact/artifact-dialog-header.tsx`
- Create: `src/components/artifact/artifact-context-rail.tsx`
- Create: `tests/entity-artifact-dialog.test.tsx`
- Modify: `src/app/globals.css`

**Step 1: Write a failing interaction test for the shared dialog**

Create `tests/entity-artifact-dialog.test.tsx` to verify:

- dialog opens centered
- `Escape` closes
- close button calls `onOpenChange(false)`
- header stays visible while body scrolls

**Step 2: Run the dialog test and confirm it fails**

Run:

```bash
pnpm test -- tests/entity-artifact-dialog.test.tsx
```

Expected: FAIL because the shell component does not exist yet.

**Step 3: Implement the shared shell**

Create `src/components/artifact/entity-artifact-dialog.tsx` with an API close to:

```tsx
type ArtifactTab = {
  value: string
  label: string
  content: ReactNode
}

type EntityArtifactDialogProps = {
  open: boolean
  title: string
  subtitle?: string
  meta?: ReactNode
  tabs: ArtifactTab[]
  rail: ReactNode
  actions?: ReactNode
  onOpenChange: (open: boolean) => void
}
```

Implementation rules:

- use `Dialog`, `DialogContent`, `Tabs`, `ScrollArea`, `Separator`
- render a sticky header
- render a two-column body on desktop
- use one `ScrollArea` for the main canvas and one for the rail
- no trading-specific labels in this shared file

**Step 4: Add global layout helpers for the artifact surface**

Add only the utility classes needed for:

- max-height artifact surface
- sticky header offset
- split-pane scroll behavior
- dimmed backdrop that still matches the desk theme

**Step 5: Re-run the test**

Run:

```bash
pnpm test -- tests/entity-artifact-dialog.test.tsx
```

Expected: PASS.

**Step 6: Commit**

```bash
git add src/components/artifact/entity-artifact-dialog.tsx src/components/artifact/artifact-dialog-header.tsx src/components/artifact/artifact-context-rail.tsx src/app/globals.css tests/entity-artifact-dialog.test.tsx
git commit -m "feat: add shared artifact dialog shell"
```

### Task 5: Replace the current app shell visuals with `shadcnblocks` patterns

**Files:**
- Modify: `src/components/app-shell.tsx`
- Modify: `src/app/layout.tsx`
- Modify: `src/app/globals.css`
- Modify: `tests/app-shell.test.tsx`
- Reuse: imported `dashboard4` block parts where practical

**Step 1: Write or update the shell test for the new navigation shape**

The shell test should still assert the top-level sections render, but it should stop asserting old terminal-rail or legacy desk tokens.

**Step 2: Refactor the shell with block-derived structure**

Use the imported dashboard shell patterns as the base for:

- top navigation
- route switcher
- action area
- content container spacing

Do not introduce a sidebar-first UX for this iteration.

**Step 3: Keep route labels stable**

Preserve these visible entries:

- Blotter
- Analytics
- Setups
- Pairs
- Positions

**Step 4: Run focused tests**

Run:

```bash
pnpm test -- tests/app-shell.test.tsx tests/analytics-route-page.test.tsx
```

Expected: PASS.

**Step 5: Commit**

```bash
git add src/components/app-shell.tsx src/app/layout.tsx src/app/globals.css tests/app-shell.test.tsx
git commit -m "feat: migrate shell visuals to shadcnblocks base"
```

### Task 6: Convert the journal page to artifact-first trade flows

**Files:**
- Modify: `src/components/journal/journal-page.tsx`
- Modify: `src/components/journal/trades-table.tsx`
- Modify: `src/components/journal/filter-bar.tsx`
- Delete: `src/components/journal/trade-inspector.tsx`
- Replace: `src/components/journal/trade-form-dialog.tsx`
- Modify: `tests/journal-page.test.tsx`
- Modify: `tests/journal-artifact-wiring.test.tsx`
- Modify: `tests/trade-submit.integration.test.tsx`

**Step 1: Update the journal interaction tests first**

Change tests so they expect:

- clicking a row pushes artifact route state instead of selecting the side inspector
- clicking `New trade` opens a create artifact state instead of a docked panel
- no `Trade inspector` region is rendered anymore

**Step 2: Run the journal-focused tests and confirm failure**

Run:

```bash
pnpm test -- tests/journal-page.test.tsx tests/journal-artifact-wiring.test.tsx tests/trade-submit.integration.test.tsx
```

Expected: FAIL because the UI still uses the legacy inspector/panel.

**Step 3: Refactor `JournalPage` to route-driven open state**

Changes:

- accept parsed artifact route state as props
- derive open trade/create trade from URL state instead of local `selectedTradeId` for detail mode
- keep lightweight local state only for transient editor drafts

**Step 4: Make rows open artifacts**

In `trades-table.tsx`, use router navigation rather than local selection:

```tsx
router.push(`/journal?${nextArtifactSearch(searchParams, { tradeId })}`)
```

Keyboard `Enter` should open the same artifact route.

**Step 5: Replace the old creation panel**

`trade-form-dialog.tsx` becomes a trade-create artifact body rendered inside the shared artifact shell. Do not keep a parallel docked panel implementation.

**Step 6: Re-run focused tests**

Run:

```bash
pnpm test -- tests/journal-page.test.tsx tests/journal-artifact-wiring.test.tsx tests/trade-submit.integration.test.tsx tests/journal-route-page.test.tsx
```

Expected: PASS.

**Step 7: Commit**

```bash
git add src/components/journal/journal-page.tsx src/components/journal/trades-table.tsx src/components/journal/filter-bar.tsx src/components/journal/trade-form-dialog.tsx tests/journal-page.test.tsx tests/journal-artifact-wiring.test.tsx tests/trade-submit.integration.test.tsx tests/journal-route-page.test.tsx
git rm src/components/journal/trade-inspector.tsx
git commit -m "feat: convert journal to artifact-first trade flows"
```

### Task 7: Rebuild the trade artifact on the shared shell

**Files:**
- Modify: `src/components/artifact/trade-artifact-sheet.tsx`
- Modify: `src/components/artifact/trade-artifact-editor.tsx`
- Modify: `src/components/artifact/artifact-toolbar.tsx`
- Modify: `src/components/artifact/timeframe-chip.tsx`
- Modify: `tests/trade-artifact-sheet.test.tsx`
- Modify: `tests/save-artifact.test.ts`
- Modify: `tests/save-trade.test.ts`

**Step 1: Update tests to the new trade artifact anatomy**

The artifact test should assert:

- `Overview`, `Evidence`, `Review`, `Related` tabs
- sticky header with close/save actions
- context rail rendered inside the artifact
- screenshots and notes render inside tab content, not side sheets

**Step 2: Run the trade artifact tests and confirm failure**

Run:

```bash
pnpm test -- tests/trade-artifact-sheet.test.tsx tests/save-artifact.test.ts tests/save-trade.test.ts
```

Expected: FAIL.

**Step 3: Convert the current trade artifact into the shared dialog composition**

Keep the artifact editor logic, but recompose it around the shared shell:

- `Overview` tab: metrics, summary, linked setup/pair
- `Evidence` tab: image/gallery blocks
- `Review` tab: notes, callouts, checklists, timeframe blocks
- `Related` tab: linked setup and pair summaries

**Step 4: Keep trade create and trade edit in one system**

Use one artifact component with mode-specific props:

```ts
type TradeArtifactMode = "create" | "edit"
```

Create mode can omit screenshots by default, but it must still use the artifact shell.

**Step 5: Re-run focused tests**

Run:

```bash
pnpm test -- tests/trade-artifact-sheet.test.tsx tests/save-artifact.test.ts tests/save-trade.test.ts tests/journal-artifact-wiring.test.tsx
```

Expected: PASS.

**Step 6: Commit**

```bash
git add src/components/artifact/trade-artifact-sheet.tsx src/components/artifact/trade-artifact-editor.tsx src/components/artifact/artifact-toolbar.tsx src/components/artifact/timeframe-chip.tsx tests/trade-artifact-sheet.test.tsx tests/save-artifact.test.ts tests/save-trade.test.ts tests/journal-artifact-wiring.test.tsx
git commit -m "feat: rebuild trade artifact on shared dialog shell"
```

### Task 8: Convert setups from split editor workspace to setup artifacts

**Files:**
- Modify: `src/app/setups/page.tsx`
- Modify: `src/components/setups/setup-gallery.tsx`
- Modify: `src/components/setups/setup-card.tsx`
- Modify: `src/components/setups/setup-stats-table.tsx`
- Create: `src/components/setups/setup-artifact-dialog.tsx`
- Create: `tests/setup-artifact-dialog.test.tsx`
- Modify: `tests/setup-gallery.test.tsx`
- Modify: `tests/setups-route-page.test.tsx`
- Modify: `tests/save-setup.test.ts`

**Step 1: Update tests to target artifact behavior**

Change setup tests so they expect:

- clicking a setup opens an artifact route
- `New setup` opens create mode in the artifact shell
- old two-column editor state is gone

**Step 2: Run setup-focused tests and confirm failure**

Run:

```bash
pnpm test -- tests/setup-gallery.test.tsx tests/setups-route-page.test.tsx tests/save-setup.test.ts
```

Expected: FAIL.

**Step 3: Rebuild the registry page around a block-derived data view**

Use the imported `data-table13` patterns for:

- registry toolbar
- search and filter affordances
- table structure

Do not keep the old persistent editor column.

**Step 4: Build `setup-artifact-dialog.tsx`**

Use the shared artifact shell with these tabs:

- `Definition`
- `Gallery`
- `Performance`
- `Trades`

The old `SetupCard` and `SetupStatsTable` should move inside the artifact tabs instead of sitting on the page surface.

**Step 5: Re-run focused tests**

Run:

```bash
pnpm test -- tests/setup-artifact-dialog.test.tsx tests/setup-gallery.test.tsx tests/setups-route-page.test.tsx tests/save-setup.test.ts
```

Expected: PASS.

**Step 6: Commit**

```bash
git add src/app/setups/page.tsx src/components/setups/setup-gallery.tsx src/components/setups/setup-card.tsx src/components/setups/setup-stats-table.tsx src/components/setups/setup-artifact-dialog.tsx tests/setup-artifact-dialog.test.tsx tests/setup-gallery.test.tsx tests/setups-route-page.test.tsx tests/save-setup.test.ts
git commit -m "feat: convert setups to artifact-first registry"
```

### Task 9: Convert pairs from split editor workspace to pair artifacts

**Files:**
- Modify: `src/app/pairs/page.tsx`
- Modify: `src/components/pairs/pairs-workspace.tsx`
- Create: `src/components/pairs/pair-artifact-dialog.tsx`
- Create: `tests/pair-artifact-dialog.test.tsx`
- Modify: `tests/pairs-workspace.test.tsx`
- Modify: `tests/pairs-route-page.test.tsx`
- Modify: `tests/save-pair.test.ts`

**Step 1: Update tests to target artifact behavior**

Change pair tests so they expect:

- clicking a pair row opens a pair artifact route
- `New pair` opens create mode in the artifact shell
- old left editor / right registry split is gone

**Step 2: Run pair-focused tests and confirm failure**

Run:

```bash
pnpm test -- tests/pairs-workspace.test.tsx tests/pairs-route-page.test.tsx tests/save-pair.test.ts
```

Expected: FAIL.

**Step 3: Rebuild the pairs registry surface**

Use the same block-derived registry vocabulary as setups, but preserve market-type badges and the table-first mental model.

**Step 4: Build `pair-artifact-dialog.tsx`**

Tabs:

- `Overview`
- `Performance`
- `Trades`
- `Context`

Show symbol, market type, linked trade stats, and any pair-specific notes.

**Step 5: Re-run focused tests**

Run:

```bash
pnpm test -- tests/pair-artifact-dialog.test.tsx tests/pairs-workspace.test.tsx tests/pairs-route-page.test.tsx tests/save-pair.test.ts
```

Expected: PASS.

**Step 6: Commit**

```bash
git add src/app/pairs/page.tsx src/components/pairs/pairs-workspace.tsx src/components/pairs/pair-artifact-dialog.tsx tests/pair-artifact-dialog.test.tsx tests/pairs-workspace.test.tsx tests/pairs-route-page.test.tsx tests/save-pair.test.ts
git commit -m "feat: convert pairs to artifact-first registry"
```

### Task 10: Refresh analytics with imported dashboard blocks and shared tokens

**Files:**
- Modify: `src/app/analytics/page.tsx`
- Modify: `src/components/analytics/overview-cards.tsx`
- Modify: `src/components/analytics/equity-chart.tsx`
- Modify: `src/components/analytics/pair-performance-table.tsx`
- Modify: `src/components/analytics/positions-stats-table.tsx`
- Modify: `src/components/analytics/mistakes-breakdown.tsx`
- Modify: `src/components/analytics/market-type-breakdown.tsx`
- Modify: `tests/analytics-route-page.test.tsx`
- Modify: `tests/positions-route-page.test.tsx`

**Step 1: Update analytics tests to match the new block-based framing**

Keep data assertions, but stop relying on the old terminal-specific layout copy.

**Step 2: Run focused analytics tests and confirm failure**

Run:

```bash
pnpm test -- tests/analytics-route-page.test.tsx tests/positions-route-page.test.tsx tests/positions-stats-table.test.tsx
```

Expected: FAIL if assertions still target old section labels or structure.

**Step 3: Adapt the imported dashboard block**

Use `dashboard4` structure for:

- analytics header rhythm
- KPI section spacing
- chart card containers
- table containers

Keep the current data sources and trading metrics. This task is visual and structural, not a data-model rewrite.

**Step 4: Re-run focused analytics tests**

Run:

```bash
pnpm test -- tests/analytics-route-page.test.tsx tests/positions-route-page.test.tsx tests/positions-stats-table.test.tsx tests/analytics-loaders.test.ts tests/analytics-repository.test.ts
```

Expected: PASS.

**Step 5: Commit**

```bash
git add src/app/analytics/page.tsx src/components/analytics/overview-cards.tsx src/components/analytics/equity-chart.tsx src/components/analytics/pair-performance-table.tsx src/components/analytics/positions-stats-table.tsx src/components/analytics/mistakes-breakdown.tsx src/components/analytics/market-type-breakdown.tsx tests/analytics-route-page.test.tsx tests/positions-route-page.test.tsx
git commit -m "feat: adapt analytics to shadcnblocks dashboard patterns"
```

### Task 11: Final regression pass and artifact cleanup

**Files:**
- Modify: `tests/e2e/journal.spec.ts`
- Modify: any remaining route/component tests that still reference removed inspector or split editor patterns
- Delete: dead files no longer referenced after migration

**Step 1: Remove dead legacy references**

Search:

```bash
rg "Trade inspector|docked panel|Setup details|Update pair|journal-trade-entry-panel" src tests
```

Delete or rewrite stale code and tests that still point at removed UX.

**Step 2: Run the full unit test suite**

Run:

```bash
pnpm test
```

Expected:

- all Vitest suites pass

**Step 3: Run the production build**

Run:

```bash
pnpm build
```

Expected:

- Next.js build passes

**Step 4: Run the critical E2E flow**

Run:

```bash
pnpm exec playwright test tests/e2e/journal.spec.ts
```

Expected:

- journal registry opens
- trade artifact opens and closes correctly

If Playwright fails because local browser binaries are missing, document that explicitly in the final verification note instead of silently skipping it.

**Step 5: Commit**

```bash
git add -A
git commit -m "feat: complete artifact-first redesign"
```

---

## Notes for Execution

- Keep `Positions` page-first in this implementation. Do not build pair-like artifacts for positions in this branch.
- Do not keep the old side inspector or split editor code behind feature flags. Remove it once the artifact replacement passes tests.
- Treat imported `shadcnblocks` files as source references first, then adapt them in small diffs. Avoid rewriting imported block files wholesale in the same commit that adds them.
- Prefer wrappers and composition over forking block code immediately.

## Verification Checklist

- `Trades`, `Setups`, and `Pairs` open as centered artifacts
- create flows use the same artifact system as edit/detail flows
- URL state opens and closes artifacts correctly
- browser `Back` closes open artifacts
- no side inspector remains on `Journal`
- no split editor registry remains on `Setups` or `Pairs`
- analytics uses `shadcnblocks`-derived dashboard structure
- all tests and build commands pass
