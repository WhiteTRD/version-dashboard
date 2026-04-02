# Variant-Style Trading Journal Redesign

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Complete UI and architecture redesign of the trading journal using the Variant portfolio reference as visual DNA — white canvas, black borders, grid background, Space Mono metadata, Playfair Display headlines, red/yellow accents — with light/dark theme toggle.

**Architecture:** Single-page shell with top navigation bar (no sidebar rail). Compact component structure with shared design tokens via CSS custom properties. Theme switching via `data-theme` attribute on `<html>`. All pages share the same AppShell wrapper.

**Tech Stack:** Next.js 14 App Router, Tailwind CSS 3.4, CSS custom properties, Inter + Space Mono + Playfair Display fonts, Prisma (unchanged), Zod (unchanged).

---

## Design Tokens Reference

### Light Theme (Default)
```
--bg: #ffffff
--bg-panel: #ffffff
--bg-hover: #fafafa
--bg-input: #f5f5f5
--grid: #f0f0f0
--border: #000000
--border-muted: #e5e5e5
--text: #000000
--text-muted: #666666
--text-meta: #999999
--accent-red: #FF3B30
--accent-yellow: #FFD60A
--accent-green: #34C759
--font-display: 'Playfair Display', serif
--font-body: 'Inter', sans-serif
--font-mono: 'Space Mono', monospace
```

### Dark Theme
```
--bg: #0a0a0a
--bg-panel: #111111
--bg-hover: #1a1a1a
--bg-input: #1a1a1a
--grid: #1a1a1a
--border: #333333
--border-muted: #222222
--text: #f0f0f0
--text-muted: #888888
--text-meta: #666666
--accent-red: #FF453A
--accent-yellow: #FFD60A
--accent-green: #30D158
```

---

## Task 1: Design System Foundation (globals.css)

**Files:**
- Modify: `src/app/globals.css`
- Modify: `src/app/layout.tsx`

**Step 1: Rewrite globals.css with design tokens and theme system**

Replace the entire `globals.css` with the new design system:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* ── Fonts ── */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,700;1,700&family=Space+Mono:wght@400;700&display=swap');

/* ── Light Theme (default) ── */
:root,
[data-theme="light"] {
  --bg: #ffffff;
  --bg-panel: #ffffff;
  --bg-hover: #fafafa;
  --bg-input: #f5f5f5;
  --bg-table-header: #fafafa;
  --grid: #f0f0f0;
  --border: #000000;
  --border-muted: #e5e5e5;
  --border-thin: #eeeeee;
  --text: #000000;
  --text-muted: #666666;
  --text-meta: #999999;
  --accent-red: #FF3B30;
  --accent-yellow: #FFD60A;
  --accent-green: #34C759;
  --shadow: 0 1px 3px rgba(0,0,0,0.08);
  --font-display: 'Playfair Display', serif;
  --font-body: 'Inter', sans-serif;
  --font-mono: 'Space Mono', monospace;
}

/* ── Dark Theme ── */
[data-theme="dark"] {
  --bg: #0a0a0a;
  --bg-panel: #111111;
  --bg-hover: #1a1a1a;
  --bg-input: #1a1a1a;
  --bg-table-header: #141414;
  --grid: #1a1a1a;
  --border: #333333;
  --border-muted: #222222;
  --border-thin: #1f1f1f;
  --text: #f0f0f0;
  --text-muted: #888888;
  --text-meta: #666666;
  --accent-red: #FF453A;
  --accent-yellow: #FFD60A;
  --accent-green: #30D158;
  --shadow: 0 1px 3px rgba(0,0,0,0.3);
}

/* ── Reset ── */
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

html {
  min-height: 100%;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

body {
  min-height: 100vh;
  font-family: var(--font-body);
  color: var(--text);
  background-color: var(--bg);
  background-image:
    linear-gradient(to right, var(--grid) 1px, transparent 1px),
    linear-gradient(to bottom, var(--grid) 1px, transparent 1px);
  background-size: 40px 40px;
}

a { color: inherit; text-decoration: none; }

/* ── Focus ── */
:is(a, button, input, textarea, select):focus-visible {
  outline: 2px solid var(--text);
  outline-offset: 2px;
}

/* ── Typography Utilities ── */
.font-display { font-family: var(--font-display); }
.font-mono { font-family: var(--font-mono); }
.font-body { font-family: var(--font-body); }

.text-meta {
  font-family: var(--font-mono);
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-meta);
}

/* ── Layout Shell ── */
.shell {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.shell-header {
  position: sticky;
  top: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 32px;
  border-bottom: 1px solid var(--border);
  background: var(--bg);
  backdrop-filter: blur(10px);
}

.shell-header[data-blur="true"] {
  background: color-mix(in srgb, var(--bg) 85%, transparent);
}

.shell-nav {
  display: flex;
  gap: 32px;
}

.shell-nav a {
  font-size: 13px;
  font-weight: 500;
  color: var(--text);
  transition: opacity 0.2s;
}

.shell-nav a:hover { opacity: 0.5; }

.shell-nav a.active {
  opacity: 1;
  text-decoration: underline;
  text-underline-offset: 4px;
}

.shell-main {
  flex: 1;
  padding: 32px;
  max-width: 1440px;
  margin: 0 auto;
  width: 100%;
}

/* ── Panel ── */
.panel {
  border: 1px solid var(--border);
  background: var(--bg-panel);
  padding: 20px;
}

.panel--hover:hover {
  background: var(--bg-hover);
}

/* ── Table ── */
.table-wrap {
  border: 1px solid var(--border);
  overflow-x: auto;
}

.table-wrap table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.table-wrap th {
  padding: 12px 16px;
  text-align: left;
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-meta);
  border-bottom: 1px solid var(--border);
  background: var(--bg-table-header);
}

.table-wrap td {
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-thin);
  color: var(--text);
}

.table-wrap tr:last-child td {
  border-bottom: none;
}

.table-wrap tr:hover td {
  background: var(--bg-hover);
}

.table-wrap tr.selected td {
  background: var(--bg-input);
}

/* ── Buttons ── */
.btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid var(--border);
  border-radius: 999px;
  padding: 6px 20px;
  font-family: var(--font-mono);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  cursor: pointer;
  background: transparent;
  color: var(--text);
  transition: background 0.2s, color 0.2s;
}

.btn:hover {
  background: var(--text);
  color: var(--bg);
}

.btn--accent {
  border-color: var(--accent-red);
  color: var(--accent-red);
}

.btn--accent:hover {
  background: var(--accent-red);
  color: #fff;
}

.btn--sm {
  padding: 4px 12px;
  font-size: 10px;
}

/* ── Form Elements ── */
.input {
  width: 100%;
  border: 1px solid var(--border);
  border-radius: 0;
  padding: 10px 14px;
  font-family: var(--font-body);
  font-size: 13px;
  color: var(--text);
  background: var(--bg-input);
  outline: none;
  transition: border-color 0.2s;
}

.input:focus {
  border-color: var(--text);
}

.input::placeholder {
  color: var(--text-meta);
}

textarea.input {
  min-height: 80px;
  resize: vertical;
}

.label {
  display: block;
  margin-bottom: 6px;
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-meta);
}

/* ── Badges / Pills ── */
.badge {
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--border-muted);
  border-radius: 999px;
  padding: 3px 10px;
  font-family: var(--font-mono);
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-muted);
}

.badge--red { border-color: var(--accent-red); color: var(--accent-red); }
.badge--yellow { border-color: var(--accent-yellow); color: var(--accent-yellow); }
.badge--green { border-color: var(--accent-green); color: var(--accent-green); }

/* ── Page Header ── */
.page-header {
  padding-bottom: 24px;
  border-bottom: 1px solid var(--border);
  margin-bottom: 24px;
}

.page-header h1 {
  font-family: var(--font-display);
  font-size: 48px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.02em;
}

.page-header p {
  margin-top: 8px;
  font-size: 14px;
  color: var(--text-muted);
  max-width: 480px;
}

/* ── Stat Card ── */
.stat-card {
  border: 1px solid var(--border);
  padding: 16px;
}

.stat-card .stat-label {
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-meta);
}

.stat-card .stat-value {
  margin-top: 8px;
  font-size: 24px;
  font-weight: 600;
  letter-spacing: -0.02em;
}

/* ── Color Semantics ── */
.text-win { color: var(--accent-green); }
.text-loss { color: var(--accent-red); }
.text-neutral { color: var(--text-muted); }

/* ── Theme Toggle ── */
.theme-toggle {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border);
  border-radius: 50%;
  cursor: pointer;
  background: transparent;
  color: var(--text);
  font-size: 14px;
  transition: background 0.2s, color 0.2s;
}

.theme-toggle:hover {
  background: var(--text);
  color: var(--bg);
}

/* ── Responsive ── */
@media (max-width: 768px) {
  .shell-header { padding: 12px 16px; }
  .shell-nav { gap: 16px; }
  .shell-main { padding: 16px; }
  .page-header h1 { font-size: 32px; }
}
```

**Step 2: Update layout.tsx with fonts and theme support**

Replace `src/app/layout.tsx`:

```tsx
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'Trading Journal',
  description: 'Personal trading journal',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <body className="antialiased">{children}</body>
    </html>
  );
}
```

**Step 3: Verify build compiles**

Run: `cd C:\Users\vanya\OneDrive\Desktop\Version\trading-journal && npx next build`
Expected: Build succeeds (pages may look broken but no compilation errors)

**Step 4: Commit**

```bash
git add src/app/globals.css src/app/layout.tsx
git commit -m "feat: add variant design system with light/dark theme tokens"
```

---

## Task 2: Theme Toggle Component

**Files:**
- Create: `src/components/theme-toggle.tsx`

**Step 1: Create theme toggle client component**

```tsx
'use client';

import { useEffect, useState } from 'react';

export function ThemeToggle() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    const stored = localStorage.getItem('theme') as 'light' | 'dark' | null;
    const initial = stored ?? 'light';
    setTheme(initial);
    document.documentElement.setAttribute('data-theme', initial);
  }, []);

  const toggle = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className="theme-toggle"
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
    >
      {theme === 'light' ? '◐' : '◑'}
    </button>
  );
}
```

**Step 2: Commit**

```bash
git add src/components/theme-toggle.tsx
git commit -m "feat: add theme toggle component"
```

---

## Task 3: AppShell Redesign (Top Navigation)

**Files:**
- Modify: `src/components/app-shell.tsx`

**Step 1: Rewrite AppShell with top navigation bar**

Replace the entire `app-shell.tsx`:

```tsx
'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ThemeToggle } from '@/components/theme-toggle';

const routes = [
  { href: '/journal', label: 'Blotter' },
  { href: '/analytics', label: 'Analytics' },
  { href: '/setups', label: 'Setups' },
  { href: '/pairs', label: 'Pairs' },
  { href: '/positions', label: 'Positions' },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="shell">
      <header className="shell-header" data-blur="true">
        <div className="text-meta">Trading Journal / [2026]</div>
        <nav className="shell-nav">
          {routes.map((route) => (
            <Link
              key={route.href}
              href={route.href}
              className={pathname === route.href ? 'active' : ''}
            >
              {route.label.toUpperCase()}
            </Link>
          ))}
        </nav>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <ThemeToggle />
          <button type="button" className="btn btn--sm">
            Desk ↗
          </button>
        </div>
      </header>
      <main className="shell-main">{children}</main>
    </div>
  );
}
```

**Step 2: Verify the shell renders**

Run: `npx next dev` and visit `/journal`
Expected: Top navigation bar with theme toggle, no sidebar

**Step 3: Commit**

```bash
git add src/components/app-shell.tsx
git commit -m "feat: redesign app shell with top navigation and theme toggle"
```

---

## Task 4: Journal Page Header

**Files:**
- Modify: `src/components/journal/journal-page.tsx`

**Step 1: Update JournalPage header section**

In `journal-page.tsx`, replace the header section (lines 102-117) with:

```tsx
<header className="page-header">
  <div className="text-meta" style={{ marginBottom: '12px' }}>Journal / Trade blotter workspace</div>
  <h1 className="font-display">Trade Blotter</h1>
  <p>Command bar, blotter, and inspector shell for live trade review.</p>
</header>
```

Also update the grid layout class on the section (line 102) from:
```tsx
className="grid gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(340px,0.95fr)]"
```
to:
```tsx
className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(320px,0.8fr)]"
```

**Step 2: Commit**

```bash
git add src/components/journal/journal-page.tsx
git commit -m "feat: update journal page header with variant styling"
```

---

## Task 5: Filter Bar Redesign

**Files:**
- Modify: `src/components/journal/filter-bar.tsx`

**Step 1: Rewrite FilterBar with new design tokens**

Replace entire `filter-bar.tsx`:

```tsx
'use client';

const filters = ['Date range', 'Pair', 'Setup', 'Position', 'Mistake', 'Follow plan', 'Win/Loss'];

type FilterBarProps = {
  onCreateTrade?: () => void;
  isTradeEntryOpen?: boolean;
  tradeEntryPanelId?: string;
};

export function FilterBar({ onCreateTrade, isTradeEntryOpen = false, tradeEntryPanelId }: FilterBarProps) {
  return (
    <section
      aria-label="Command bar"
      className="panel"
      style={{ padding: '12px 16px' }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
        <span className="badge" style={{ marginRight: '4px' }}>Command bar</span>
        {filters.map((filter) => (
          <button key={filter} type="button" className="btn btn--sm">
            {filter}
          </button>
        ))}
        <button
          type="button"
          onClick={onCreateTrade}
          aria-expanded={isTradeEntryOpen}
          aria-controls={tradeEntryPanelId}
          className="btn btn--accent btn--sm"
        >
          + New Trade
        </button>
      </div>
    </section>
  );
}
```

**Step 2: Commit**

```bash
git add src/components/journal/filter-bar.tsx
git commit -m "feat: redesign filter bar with variant styling"
```

---

## Task 6: Quick Stats Strip Redesign

**Files:**
- Modify: `src/components/journal/quick-stats-strip.tsx`

**Step 1: Rewrite QuickStatsStrip with stat-card class**

Replace entire `quick-stats-strip.tsx`:

```tsx
import type { JournalStats } from '@/components/journal/journal-page';

type QuickStatsStripProps = {
  stats: JournalStats;
};

const statItems = [
  { label: 'Trades', key: 'trades' as const },
  { label: 'Win rate', key: 'winRate' as const },
  { label: 'Avg RR', key: 'avgRR' as const },
  { label: 'Net profit %', key: 'netProfit' as const },
  { label: 'Follow-plan %', key: 'followPlan' as const },
];

function formatStatValue(label: string, value: number) {
  if (label === 'Trades') return `${value}`;
  if (label === 'Avg RR') return `${value.toFixed(2)}R`;
  if (label === 'Net profit %') return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
  return `${value.toFixed(1)}%`;
}

function getStatColorClass(label: string, value: number): string {
  if (label === 'Net profit %') return value >= 0 ? 'text-win' : 'text-loss';
  if (label === 'Win rate') return value >= 50 ? 'text-win' : 'text-loss';
  return '';
}

export function QuickStatsStrip({ stats }: QuickStatsStripProps) {
  return (
    <section
      aria-label="Quick stats"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
        gap: '1px',
      }}
    >
      {statItems.map((item) => (
        <article key={item.label} className="stat-card">
          <p className="stat-label">{item.label}</p>
          <p className={`stat-value ${getStatColorClass(item.label, stats[item.key])}`}>
            {formatStatValue(item.label, stats[item.key])}
          </p>
        </article>
      ))}
    </section>
  );
}
```

**Step 2: Commit**

```bash
git add src/components/journal/quick-stats-strip.tsx
git commit -m "feat: redesign quick stats strip with variant styling"
```

---

## Task 7: Trades Table Redesign

**Files:**
- Modify: `src/components/journal/trades-table.tsx`

**Step 1: Rewrite TradesTable with new table-wrap class**

Replace entire `trades-table.tsx`:

```tsx
'use client';

import { useMemo, useState } from 'react';
import type { JournalTrade } from '@/components/journal/journal-page';

type TradesTableProps = {
  trades: JournalTrade[];
  selectedTradeId?: number | null;
  onSelectTrade?: (tradeId: number) => void;
  onOpenArtifact?: (tradeId: number) => void;
};

const columns = ['Trade', 'Date & Time', 'Pair', 'Setup', 'Position', 'Risk, %', 'RR ratio', 'Follow plan', 'Win', 'Profit, %', 'Mistakes'];

type SortKey = 'id' | 'dateTimeIso' | 'pair' | 'setup' | 'position' | 'riskPercent' | 'rrRatio' | 'followPlan' | 'isWin' | 'profitPercent' | 'mistakes';

type SortState = {
  key: SortKey;
  direction: 'asc' | 'desc';
};

const columnSortMap: Record<string, SortKey | null> = {
  Trade: 'id',
  'Date & Time': 'dateTimeIso',
  Pair: 'pair',
  Setup: 'setup',
  Position: 'position',
  'Risk, %': 'riskPercent',
  'RR ratio': 'rrRatio',
  'Follow plan': 'followPlan',
  Win: 'isWin',
  'Profit, %': 'profitPercent',
  Mistakes: 'mistakes',
};

function compareValues(a: JournalTrade, b: JournalTrade, key: SortKey) {
  if (key === 'id') return a.id - b.id;
  if (key === 'position') return a.position === b.position ? 0 : a.position === 'LONG' ? -1 : 1;
  if (key === 'followPlan' || key === 'isWin') return Number(a[key]) - Number(b[key]);
  if (key === 'mistakes') return a.mistakes.length - b.mistakes.length;
  if (key === 'dateTimeIso') return new Date(a.dateTimeIso).getTime() - new Date(b.dateTimeIso).getTime();
  if (typeof a[key] === 'number' && typeof b[key] === 'number') return a[key] - b[key];
  return String(a[key]).localeCompare(String(b[key]));
}

export function TradesTable({ trades, selectedTradeId = null, onSelectTrade, onOpenArtifact }: TradesTableProps) {
  const [sortState, setSortState] = useState<SortState>({ key: 'dateTimeIso', direction: 'desc' });

  const sortedTrades = useMemo(() => {
    return [...trades].sort((left, right) => {
      const comparison = compareValues(left, right, sortState.key);
      return sortState.direction === 'asc' ? comparison : -comparison;
    });
  }, [sortState.direction, sortState.key, trades]);

  function handleSort(column: string) {
    const sortKey = columnSortMap[column];
    if (!sortKey) return;
    setSortState((current) => {
      if (current.key === sortKey) {
        return { key: sortKey, direction: current.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { key: sortKey, direction: sortKey === 'dateTimeIso' ? 'desc' : 'asc' };
    });
  }

  function formatTradeDateTime(dateTimeIso: string) {
    return new Intl.DateTimeFormat('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'UTC',
    }).format(new Date(dateTimeIso));
  }

  return (
    <div className="table-wrap">
      <table style={{ minWidth: '1100px' }}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column}>
                {columnSortMap[column] ? (
                  <button
                    type="button"
                    onClick={() => handleSort(column)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.1em',
                      color: 'var(--text-meta)',
                    }}
                  >
                    <span>{column}</span>
                    <span style={{ fontSize: '10px' }}>
                      {sortState.key === columnSortMap[column] ? (sortState.direction === 'asc' ? '↑' : '↓') : '↕'}
                    </span>
                  </button>
                ) : (
                  column
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {trades.length === 0 ? (
            <tr>
              <td colSpan={columns.length} style={{ padding: '40px 16px', textAlign: 'center', color: 'var(--text-meta)' }}>
                No trades yet. Use + New Trade to add your first journal entry.
              </td>
            </tr>
          ) : (
            sortedTrades.map((trade) => {
              const isSelected = selectedTradeId === trade.id;
              return (
                <tr
                  key={trade.id}
                  tabIndex={0}
                  aria-selected={isSelected}
                  className={isSelected ? 'selected' : ''}
                  style={{ cursor: 'pointer' }}
                  onClick={() => onSelectTrade?.(trade.id)}
                  onKeyDown={(event) => {
                    if (event.key === ' ') {
                      event.preventDefault();
                      onSelectTrade?.(trade.id);
                      return;
                    }
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      onSelectTrade?.(trade.id);
                      onOpenArtifact?.(trade.id);
                    }
                  }}
                >
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <span style={{ fontWeight: 600 }}>#{trade.id}</span>
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          onSelectTrade?.(trade.id);
                          onOpenArtifact?.(trade.id);
                        }}
                        className="btn btn--sm"
                        style={{ padding: '2px 8px', fontSize: '9px', width: 'fit-content' }}
                      >
                        Review
                      </button>
                    </div>
                  </td>
                  <td>{formatTradeDateTime(trade.dateTimeIso)}</td>
                  <td style={{ fontWeight: 500 }}>{trade.pair}</td>
                  <td>{trade.setup}</td>
                  <td>
                    <span className={trade.position === 'LONG' ? 'badge badge--green' : 'badge badge--red'}>
                      {trade.position}
                    </span>
                  </td>
                  <td>{trade.riskPercent}%</td>
                  <td>{trade.rrRatio}</td>
                  <td>{trade.followPlan ? '✓' : '✗'}</td>
                  <td>
                    <span className={trade.isWin ? 'text-win' : 'text-loss'}>
                      {trade.isWin ? 'Win' : 'Loss'}
                    </span>
                  </td>
                  <td>
                    <span className={trade.profitPercent >= 0 ? 'text-win' : 'text-loss'}>
                      {trade.profitPercent > 0 ? '+' : ''}{trade.profitPercent}%
                    </span>
                  </td>
                  <td>
                    {trade.mistakes.length > 0 ? (
                      <span className="badge badge--yellow">{trade.mistakes.length} mistakes</span>
                    ) : '—'}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
```

**Step 2: Commit**

```bash
git add src/components/journal/trades-table.tsx
git commit -m "feat: redesign trades table with variant styling"
```

---

## Task 8: Trade Inspector Redesign

**Files:**
- Modify: `src/components/journal/trade-inspector.tsx`

**Step 1: Rewrite TradeInspector with panel class**

Replace entire `trade-inspector.tsx`:

```tsx
'use client';

import type { JournalTrade } from '@/components/journal/journal-page';

type TradeInspectorProps = {
  trade: JournalTrade | null;
  artifactBlockCount: number;
  onOpenReview?: (tradeId: number) => void;
};

function formatTradeDateTime(dateTimeIso: string) {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'UTC',
  }).format(new Date(dateTimeIso));
}

export function TradeInspector({ trade, artifactBlockCount, onOpenReview }: TradeInspectorProps) {
  if (!trade) {
    return (
      <section aria-label="Trade inspector" className="panel" style={{ minHeight: '400px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          <p className="text-meta">Inspector</p>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 700, marginTop: '12px' }}>
            Select a trade
          </h2>
          <p style={{ marginTop: '8px', fontSize: '14px', color: 'var(--text-muted)', maxWidth: '280px' }}>
            Click a row to inspect trade details. Open review explicitly when you want to edit artifacts.
          </p>
        </div>
        <div style={{ marginTop: '24px', padding: '16px', border: '1px dashed var(--border-muted)', color: 'var(--text-meta)', fontSize: '13px' }}>
          Inspector placeholder
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Trade inspector" className="panel" style={{ minHeight: '400px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
        <div>
          <p className="text-meta">Inspector</p>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 700, marginTop: '8px' }}>
            Trade #{trade.id}
          </h2>
          <p style={{ marginTop: '4px', fontSize: '13px', color: 'var(--text-muted)' }}>
            {formatTradeDateTime(trade.dateTimeIso)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onOpenReview?.(trade.id)}
          className="btn btn--accent btn--sm"
        >
          Open review
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1px', marginTop: '20px' }}>
        <div className="stat-card">
          <p className="stat-label">Pair</p>
          <p className="stat-value" style={{ fontSize: '16px' }}>{trade.pair}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Setup</p>
          <p className="stat-value" style={{ fontSize: '16px' }}>{trade.setup}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Position</p>
          <p className="stat-value" style={{ fontSize: '16px' }}>
            <span className={trade.position === 'LONG' ? 'text-win' : 'text-loss'}>{trade.position}</span>
          </p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Artifact blocks</p>
          <p className="stat-value" style={{ fontSize: '16px' }}>{artifactBlockCount}</p>
        </div>
      </div>

      <div className="stat-card" style={{ marginTop: '1px' }}>
        <p className="stat-label">Execution snapshot</p>
        <p style={{ marginTop: '8px', fontSize: '13px' }}>
          {trade.followPlan ? 'Followed plan' : 'Plan deviation'} ·{' '}
          <span className={trade.isWin ? 'text-win' : 'text-loss'}>{trade.isWin ? 'Win' : 'Loss'}</span> ·{' '}
          <span className={trade.profitPercent >= 0 ? 'text-win' : 'text-loss'}>
            {trade.profitPercent > 0 ? '+' : ''}{trade.profitPercent}%
          </span>{' '}
          · RR {trade.rrRatio}
        </p>
        <p style={{ marginTop: '6px', fontSize: '13px', color: 'var(--text-muted)' }}>
          {trade.mistakes.length > 0 ? (
            <>
              {trade.mistakes.map((m) => (
                <span key={m} className="badge badge--yellow" style={{ marginRight: '4px' }}>{m}</span>
              ))}
            </>
          ) : 'No mistakes logged.'}
        </p>
      </div>
    </section>
  );
}
```

**Step 2: Commit**

```bash
git add src/components/journal/trade-inspector.tsx
git commit -m "feat: redesign trade inspector with variant styling"
```

---

## Task 9: Trade Form Dialog Redesign

**Files:**
- Modify: `src/components/journal/trade-form-dialog.tsx`

**Step 1: Rewrite TradeFormDialog with new design tokens**

Replace entire `trade-form-dialog.tsx`:

```tsx
'use client';

import { useEffect, useState, type FormEvent } from 'react';
import {
  formatDateTimeInput,
  normalizeTradeFormInput,
  type TradeRecord,
  type TradeSubmission,
} from '@/lib/validation/trade-schema';

type TradeFormDialogProps = {
  open: boolean;
  panelId?: string;
  mode?: 'create' | 'edit';
  initialValues?: Partial<TradeRecord>;
  onSubmit: (values: TradeSubmission) => Promise<unknown> | unknown;
  onOpenChange?: (open: boolean) => void;
};

type TradeFormState = {
  id: string;
  dateTime: string;
  pair: string;
  setup: string;
  position: 'LONG' | 'SHORT';
  riskPercent: string;
  rrRatio: string;
  followPlan: boolean;
  isWin: boolean;
  profitPercent: string;
  mistakes: string;
};

const createBlankState = (): TradeFormState => ({
  id: '',
  dateTime: '',
  pair: '',
  setup: '',
  position: 'LONG',
  riskPercent: '',
  rrRatio: '',
  followPlan: false,
  isWin: false,
  profitPercent: '',
  mistakes: '',
});

const toInputValue = (value?: number) => (value === undefined ? '' : String(value));

const buildState = (initialValues?: Partial<TradeRecord>): TradeFormState => {
  const blank = createBlankState();
  if (!initialValues) return blank;
  return {
    ...blank,
    id: toInputValue(initialValues.id),
    dateTime: initialValues.dateTimeIso ? formatDateTimeInput(initialValues.dateTimeIso) : blank.dateTime,
    pair: initialValues.pair ?? '',
    setup: initialValues.setup ?? '',
    position: initialValues.position ?? 'LONG',
    riskPercent: toInputValue(initialValues.riskPercent),
    rrRatio: toInputValue(initialValues.rrRatio),
    followPlan: initialValues.followPlan ?? false,
    isWin: initialValues.isWin ?? false,
    profitPercent: toInputValue(initialValues.profitPercent),
    mistakes: initialValues.mistakes?.join('\n') ?? '',
  };
};

export function TradeFormDialog({ open, panelId, mode = 'create', initialValues, onSubmit, onOpenChange }: TradeFormDialogProps) {
  const [form, setForm] = useState(() => buildState(initialValues));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setForm(buildState(initialValues));
      setError(null);
      setIsSaving(false);
    }
  }, [initialValues, open]);

  if (!open) return null;

  const updateField = <K extends keyof TradeFormState>(field: K, value: TradeFormState[K]) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSaving(true);
    try {
      await onSubmit(normalizeTradeFormInput({
        id: form.id, dateTime: form.dateTime, pair: form.pair, setup: form.setup,
        position: form.position, riskPercent: form.riskPercent, rrRatio: form.rrRatio,
        followPlan: form.followPlan, isWin: form.isWin, profitPercent: form.profitPercent, mistakes: form.mistakes,
      }));
      onOpenChange?.(false);
    } catch (submissionError) {
      setError(submissionError instanceof Error ? 'Please check the entered values.' : 'Unable to save the trade.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section id={panelId} role="region" aria-labelledby="trade-form-dialog-title" className="panel">
      <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '16px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <p className="text-meta">{mode === 'edit' ? 'Edit trade' : 'New trade'}</p>
          <h2 id="trade-form-dialog-title" style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 700, marginTop: '8px' }}>
            Quick entry
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Fast desktop capture with ISO datetime preserved.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="badge">Trade #{form.id || 'auto'}</span>
          <button type="button" onClick={() => onOpenChange?.(false)} className="btn btn--sm">
            Close
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '16px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          <label>
            <span className="label">Date & Time</span>
            <input type="text" value={form.dateTime} onChange={(e) => updateField('dateTime', e.target.value)} className="input" placeholder="2026-03-27 09:30" />
          </label>
          <label>
            <span className="label">Pair</span>
            <input type="text" value={form.pair} onChange={(e) => updateField('pair', e.target.value)} className="input" placeholder="BTCUSDT" style={{ textTransform: 'uppercase' }} />
          </label>
        </div>

        <label>
          <span className="label">Setup</span>
          <input type="text" value={form.setup} onChange={(e) => updateField('setup', e.target.value)} className="input" placeholder="Setup#3" />
        </label>

        <fieldset>
          <legend className="label">Position</legend>
          <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
            {(['LONG', 'SHORT'] as const).map((position) => (
              <button
                key={position}
                type="button"
                onClick={() => updateField('position', position)}
                className={`btn btn--sm ${form.position === position ? (position === 'LONG' ? 'badge badge--green' : 'badge badge--red') : ''}`}
                style={form.position === position ? { pointerEvents: 'none' } : undefined}
              >
                {position}
              </button>
            ))}
          </div>
        </fieldset>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '16px' }}>
          <label>
            <span className="label">Risk, %</span>
            <input type="number" step="0.1" value={form.riskPercent} onChange={(e) => updateField('riskPercent', e.target.value)} className="input" placeholder="1" />
          </label>
          <label>
            <span className="label">RR ratio</span>
            <input type="number" step="0.1" value={form.rrRatio} onChange={(e) => updateField('rrRatio', e.target.value)} className="input" placeholder="2.2" />
          </label>
          <label>
            <span className="label">Profit, %</span>
            <input type="number" step="0.1" value={form.profitPercent} onChange={(e) => updateField('profitPercent', e.target.value)} className="input" placeholder="0" />
          </label>
        </div>

        <div>
          <span className="label">Flags</span>
          <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
            <button
              type="button"
              onClick={() => updateField('followPlan', !form.followPlan)}
              className={`btn btn--sm ${form.followPlan ? 'badge badge--green' : ''}`}
              style={form.followPlan ? { pointerEvents: 'none' } : undefined}
            >
              {form.followPlan ? '✓ ' : ''}Follow plan
            </button>
            <button
              type="button"
              onClick={() => updateField('isWin', !form.isWin)}
              className={`btn btn--sm ${form.isWin ? 'badge badge--green' : ''}`}
              style={form.isWin ? { pointerEvents: 'none' } : undefined}
            >
              {form.isWin ? '✓ ' : ''}Win
            </button>
          </div>
        </div>

        <label>
          <span className="label">Mistakes</span>
          <textarea value={form.mistakes} onChange={(e) => updateField('mistakes', e.target.value)} className="input" placeholder="Loss of context, late entry" />
        </label>

        {error && (
          <div style={{ padding: '12px 16px', border: '1px solid var(--accent-red)', color: 'var(--accent-red)', fontSize: '13px' }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
          <button type="button" onClick={() => onOpenChange?.(false)} className="btn btn--sm">
            Cancel
          </button>
          <button type="submit" disabled={isSaving} className="btn btn--accent">
            {isSaving ? 'Saving...' : mode === 'edit' ? 'Save changes' : 'Save trade'}
          </button>
        </div>
      </form>
    </section>
  );
}
```

**Step 2: Commit**

```bash
git add src/components/journal/trade-form-dialog.tsx
git commit -m "feat: redesign trade form dialog with variant styling"
```

---

## Task 10: Analytics Components Redesign

**Files:**
- Modify: `src/components/analytics/overview-cards.tsx`
- Modify: `src/components/analytics/equity-chart.tsx`
- Modify: `src/components/analytics/pair-performance-table.tsx`
- Modify: `src/components/analytics/positions-stats-table.tsx`
- Modify: `src/components/analytics/mistakes-breakdown.tsx`
- Modify: `src/components/analytics/market-type-breakdown.tsx`

**Step 1: Rewrite all analytics components in parallel**

Each component follows the same pattern: replace `rounded-3xl border border-white/10 bg-[rgba(8,12,18,0.82)]` with `panel` class, use `text-meta` for labels, `stat-card` for stat items, `table-wrap` for tables.

**overview-cards.tsx:**
```tsx
import type { OverviewSummary } from '@/lib/repositories/analytics-repository';

type OverviewCardsProps = { overview: OverviewSummary; };

const statItems = [
  { label: 'Trades', key: 'totalTrades' as const },
  { label: 'Win rate', key: 'winRate' as const },
  { label: 'Avg RR', key: 'avgRR' as const },
  { label: 'Net profit %', key: 'netProfitPercent' as const },
  { label: 'Follow-plan %', key: 'followPlanRate' as const },
];

function formatValue(label: string, value: number) {
  if (label === 'Trades') return `${value}`;
  if (label === 'Avg RR') return `${value.toFixed(2)}R`;
  if (label === 'Net profit %') return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
  return `${value.toFixed(1)}%`;
}

function getColor(label: string, value: number): string {
  if (label === 'Net profit %') return value >= 0 ? 'text-win' : 'text-loss';
  if (label === 'Win rate') return value >= 50 ? 'text-win' : 'text-loss';
  return '';
}

export function OverviewCards({ overview }: OverviewCardsProps) {
  return (
    <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1px' }}>
      {statItems.map((item) => (
        <article key={item.label} className="stat-card">
          <p className="stat-label">{item.label}</p>
          <p className={`stat-value ${getColor(item.label, overview[item.key])}`}>
            {formatValue(item.label, overview[item.key])}
          </p>
        </article>
      ))}
    </section>
  );
}
```

**equity-chart.tsx:**
```tsx
import type { EquityPoint } from '@/lib/repositories/analytics-repository';

type EquityChartProps = { points: EquityPoint[]; };

const width = 720;
const height = 240;
const padding = 24;
const chartWidth = width - padding * 2;
const chartHeight = height - padding * 2;

const formatSignedPercent = (value: number) => `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;

export function EquityChart({ points }: EquityChartProps) {
  if (points.length === 0) {
    return (
      <section className="panel">
        <p className="text-meta">Equity curve</p>
        <p style={{ marginTop: '12px', fontSize: '13px', color: 'var(--text-muted)' }}>
          Add trades to visualize cumulative performance.
        </p>
      </section>
    );
  }

  const values = points.map((point) => point.equity);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const polyline = points
    .map((point, index) => {
      const x = padding + (points.length === 1 ? chartWidth / 2 : (index / (points.length - 1)) * chartWidth);
      const y = padding + ((max - point.equity) / range) * chartHeight;
      return `${x},${y}`;
    })
    .join(' ');

  const latest = points[points.length - 1];

  return (
    <section className="panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <p className="text-meta">Equity curve</p>
          <p style={{ marginTop: '4px', fontSize: '12px', color: 'var(--text-muted)' }}>Cumulative net performance.</p>
        </div>
        <p className={latest.equity >= 0 ? 'text-win' : 'text-loss'} style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 700 }}>
          {formatSignedPercent(latest.equity)}
        </p>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Equity curve chart" style={{ width: '100%', height: '200px', marginTop: '16px' }}>
        <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="var(--border-muted)" strokeWidth={1} />
        <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="var(--border-muted)" strokeWidth={1} />
        <polyline fill="none" stroke="var(--text)" strokeWidth={2} points={polyline} />
      </svg>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
        <span className="text-meta">{points[0].label}</span>
        <span className="text-meta">{latest.label}</span>
      </div>
    </section>
  );
}
```

**pair-performance-table.tsx:**
```tsx
export type PerformanceTableRow = {
  label: string;
  marketType?: string | null;
  trades: number;
  winRate: number;
  avgRR: number;
  netProfitPercent: number;
  followPlanRate: number;
};

type PairPerformanceTableProps = {
  title: string;
  description: string;
  ariaLabel: string;
  labelColumn: string;
  rows: PerformanceTableRow[];
  emptyMessage: string;
  showMarketType?: boolean;
};

const formatPercent = (value: number) => `${value.toFixed(1)}%`;

export function PairPerformanceTable({ title, description, ariaLabel, labelColumn, rows, emptyMessage, showMarketType = false }: PairPerformanceTableProps) {
  return (
    <section className="panel">
      <p className="text-meta">{title}</p>
      <p style={{ marginTop: '4px', fontSize: '13px', color: 'var(--text-muted)' }}>{description}</p>

      {rows.length === 0 ? (
        <p style={{ marginTop: '12px', fontSize: '13px', color: 'var(--text-muted)' }}>{emptyMessage}</p>
      ) : (
        <div className="table-wrap" style={{ marginTop: '12px' }}>
          <table style={{ minWidth: '760px' }}>
            <thead>
              <tr>
                <th>{labelColumn}</th>
                {showMarketType ? <th>Market</th> : null}
                <th>Trades</th>
                <th>Win rate</th>
                <th>Avg RR</th>
                <th>Net profit %</th>
                <th>Follow-plan %</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={`${labelColumn}-${row.label}`}>
                  <td style={{ fontWeight: 600 }}>{row.label}</td>
                  {showMarketType ? (
                    <td><span className="badge">{row.marketType ?? 'Unmapped'}</span></td>
                  ) : null}
                  <td>{row.trades}</td>
                  <td>{formatPercent(row.winRate)}</td>
                  <td>{row.avgRR.toFixed(2)}R</td>
                  <td className={row.netProfitPercent >= 0 ? 'text-win' : 'text-loss'}>
                    {row.netProfitPercent >= 0 ? '+' : ''}{formatPercent(row.netProfitPercent)}
                  </td>
                  <td>{formatPercent(row.followPlanRate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
```

**positions-stats-table.tsx:**
```tsx
import type { PositionStatsRow } from '@/lib/repositories/analytics-repository';

type PositionsStatsTableProps = {
  rows: PositionStatsRow[];
  title?: string;
  description?: string;
  ariaLabel?: string;
};

const formatPercent = (value: number) => `${value.toFixed(1)}%`;

export function PositionsStatsTable({ rows, title = 'Direction breakdown', description = 'Long and short execution split.', ariaLabel = 'Direction stats table' }: PositionsStatsTableProps) {
  return (
    <section className="panel">
      <p className="text-meta">{title}</p>
      <p style={{ marginTop: '4px', fontSize: '13px', color: 'var(--text-muted)' }}>{description}</p>

      <div className="table-wrap" style={{ marginTop: '12px' }}>
        <table style={{ minWidth: '700px' }}>
          <thead>
            <tr>
              <th>Direction</th>
              <th>Trades</th>
              <th>Win rate</th>
              <th>Avg RR</th>
              <th>Net profit %</th>
              <th>Follow-plan %</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.position}>
                <td style={{ fontWeight: 600 }}>{row.position}</td>
                <td>{row.trades}</td>
                <td>{formatPercent(row.winRate)}</td>
                <td>{row.avgRR.toFixed(2)}R</td>
                <td className={row.netProfitPercent >= 0 ? 'text-win' : 'text-loss'}>
                  {row.netProfitPercent >= 0 ? '+' : ''}{formatPercent(row.netProfitPercent)}
                </td>
                <td>{formatPercent(row.followPlanRate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
```

**mistakes-breakdown.tsx:**
```tsx
import type { MistakeBreakdownRow } from '@/lib/repositories/analytics-repository';

type MistakesBreakdownProps = { rows: MistakeBreakdownRow[]; };

export function MistakesBreakdown({ rows }: MistakesBreakdownProps) {
  const maxCount = Math.max(...rows.map((row) => row.count), 1);

  return (
    <section className="panel">
      <p className="text-meta">Mistakes breakdown</p>
      {rows.length === 0 ? (
        <p style={{ marginTop: '12px', fontSize: '13px', color: 'var(--text-muted)' }}>No recorded mistakes yet.</p>
      ) : (
        <ul style={{ marginTop: '12px', listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {rows.map((row) => (
            <li key={row.name}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                <span style={{ fontWeight: 600 }}>{row.name}</span>
                <span style={{ color: 'var(--text-muted)' }}>{row.count} trades · {row.tradeRate.toFixed(1)}%</span>
              </div>
              <div style={{ height: '6px', marginTop: '6px', background: 'var(--bg-input)' }}>
                <div style={{ height: '100%', background: 'var(--accent-yellow)', width: `${(row.count / maxCount) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
```

**market-type-breakdown.tsx:**
```tsx
import type { MarketTypeBreakdownRow } from '@/lib/repositories/analytics-repository';

type MarketTypeBreakdownProps = { rows: MarketTypeBreakdownRow[]; };

const formatPercent = (value: number) => `${value.toFixed(1)}%`;

export function MarketTypeBreakdown({ rows }: MarketTypeBreakdownProps) {
  return (
    <section className="panel">
      <p className="text-meta">Market type breakdown</p>
      <p style={{ marginTop: '4px', fontSize: '13px', color: 'var(--text-muted)' }}>FX and crypto edge split.</p>

      {rows.length === 0 ? (
        <p style={{ marginTop: '12px', fontSize: '13px', color: 'var(--text-muted)' }}>No market-type performance yet.</p>
      ) : (
        <div className="table-wrap" style={{ marginTop: '12px' }}>
          <table>
            <thead>
              <tr>
                <th>Market</th>
                <th>Trades</th>
                <th>Win rate</th>
                <th>Avg RR</th>
                <th>Net profit %</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.marketType}>
                  <td style={{ fontWeight: 600 }}>{row.marketType}</td>
                  <td>{row.trades}</td>
                  <td>{formatPercent(row.winRate)}</td>
                  <td>{row.avgRR.toFixed(2)}R</td>
                  <td className={row.netProfitPercent >= 0 ? 'text-win' : 'text-loss'}>
                    {row.netProfitPercent >= 0 ? '+' : ''}{formatPercent(row.netProfitPercent)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
```

**Step 2: Commit**

```bash
git add src/components/analytics/
git commit -m "feat: redesign all analytics components with variant styling"
```

---

## Task 11: Setups Components Redesign

**Files:**
- Modify: `src/components/setups/setup-gallery.tsx`
- Modify: `src/components/setups/setup-card.tsx`
- Modify: `src/components/setups/setup-stats-table.tsx`

**Step 1: Rewrite all setups components**

**setup-gallery.tsx** — Replace the entire file with the new design. Keep all logic but change all styling to use the new CSS classes and inline styles with CSS variables.

**setup-card.tsx** — Replace the entire file. Use `panel` class, `text-meta` for labels, `badge` for tags.

**setup-stats-table.tsx** — Replace the entire file. Use `table-wrap` class.

**Step 2: Commit**

```bash
git add src/components/setups/
git commit -m "feat: redesign setups components with variant styling"
```

---

## Task 12: Pairs Workspace Redesign

**Files:**
- Modify: `src/components/pairs/pairs-workspace.tsx`

**Step 1: Rewrite PairsWorkspace with new design**

Replace entire file. Use `panel` class, `table-wrap` for the table, `btn` classes for buttons, `input` and `label` classes for form elements.

**Step 2: Commit**

```bash
git add src/components/pairs/pairs-workspace.tsx
git commit -m "feat: redesign pairs workspace with variant styling"
```

---

## Task 13: Page Files Update (Headers)

**Files:**
- Modify: `src/app/analytics/page.tsx`
- Modify: `src/app/setups/page.tsx`
- Modify: `src/app/pairs/page.tsx`
- Modify: `src/app/positions/page.tsx`

**Step 1: Update all page headers to use page-header class**

For each page, replace the header section with:

```tsx
<header className="page-header">
  <div className="text-meta" style={{ marginBottom: '12px' }}>Section / Subsection</div>
  <h1 className="font-display">Page Title</h1>
  <p>Description text.</p>
</header>
```

Remove all old `rounded-full border border-white/10 bg-white/5` pill badges.

**Step 2: Commit**

```bash
git add src/app/analytics/page.tsx src/app/setups/page.tsx src/app/pairs/page.tsx src/app/positions/page.tsx
git commit -m "feat: update all page headers with variant styling"
```

---

## Task 14: Trade Artifact Sheet Update

**Files:**
- Modify: `src/components/artifact/trade-artifact-sheet.tsx`
- Modify: `src/components/artifact/trade-artifact-editor.tsx`
- Modify: `src/components/artifact/artifact-toolbar.tsx`
- Modify: `src/components/artifact/timeframe-chip.tsx`

**Step 1: Update artifact components styling**

Update the artifact sheet overlay to use `panel` class instead of the old dark glassmorphism. Update toolbar buttons to use `btn` classes. Update timeframe chips to use `badge` classes.

**Step 2: Commit**

```bash
git add src/components/artifact/
git commit -m "feat: redesign artifact components with variant styling"
```

---

## Task 15: Tailwind Config Cleanup

**Files:**
- Modify: `tailwind.config.ts`

**Step 1: Remove unused Tailwind extensions**

Since most styling now uses CSS custom properties and inline styles, simplify the Tailwind config:

```ts
import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}', './tests/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-display)', 'serif'],
        body: ['var(--font-body)', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
```

**Step 2: Commit**

```bash
git add tailwind.config.ts
git commit -m "chore: simplify tailwind config for variant design system"
```

---

## Task 16: Final Verification

**Step 1: Build the project**

Run: `cd C:\Users\vanya\OneDrive\Desktop\Version\trading-journal && npx next build`
Expected: Build succeeds with no errors

**Step 2: Run dev server and verify all pages**

Run: `npx next dev`

Verify:
- [ ] `/journal` — Blotter with top nav, theme toggle, filter bar, table, inspector
- [ ] `/analytics` — Overview cards, equity chart, tables
- [ ] `/setups` — Setup registry with editor
- [ ] `/pairs` — Pairs registry with editor
- [ ] `/positions` — Direction breakdown table
- [ ] Theme toggle switches between light and dark
- [ ] Grid background visible on both themes
- [ ] Black borders on light theme, dark borders on dark theme
- [ ] Playfair Display headlines, Space Mono metadata, Inter body text

**Step 3: Run tests**

Run: `npx vitest run`
Expected: All tests pass (may need minor updates to match new class names)

**Step 4: Final commit**

```bash
git add -A
git commit -m "feat: complete variant-style trading journal redesign"
```

---

## Non-Goals

- Mobile-first responsive design (desktop-first as per original spec)
- New trade-entry fields
- Database schema changes
- New analytics views
- Broker sync / auto-import

## Success Criteria

- The product visually matches the Variant reference DNA (white canvas, black borders, grid, mono metadata, serif headlines)
- Light theme is default, dark theme available via toggle
- All existing functionality preserved
- Build compiles without errors
- Theme toggle persists across page navigation
