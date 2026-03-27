# Trading Journal Design

## Goal

Build a desktop-first personal trading journal for manual trade entry. The product should optimize for speed of logging, then expand each trade into a freeform artifact page with screenshots, timeframe notes, and post-trade reflection.

## Product Principles

- Ledger first: the table is the main workspace, not a secondary view.
- Artifact depth on demand: each trade opens into a richer, Notion-like page without leaving the journal context.
- Analytics from one source of truth: setup, position, discipline, and performance views are derived from the trade ledger.
- Calm visual tone: light UI inspired by Scope360, with compact cards, soft borders, and restrained use of color.
- Desktop-first density: prioritize fast scanning, wide tables, keyboard-friendly actions, and side-by-side comparison patterns.

## Primary User Workflow

1. Open the Journal screen.
2. Filter by date range, pair, setup, position, result, or discipline flags.
3. Add or edit a trade quickly from the ledger.
4. Click a trade row to open its artifact overlay.
5. Add timeframe sections, screenshots, and notes in a freeform page.
6. Review derived analytics in Analytics, Setups, and Positions views.

## Information Architecture

### 1. Journal

The default landing screen and primary workspace.

Core regions:

- Top filter bar
  - Date range
  - Pair
  - Setup
  - Position
  - Mistake
  - Follow plan
  - Win / loss
  - `+ New Trade`
- Quick stats strip
  - Trades
  - Win rate
  - Average RR
  - Net profit %
  - Follow-plan %
- Trade ledger
  - Dense desktop table
  - Sortable columns
  - Hover states
  - Row click opens artifact overlay

Base columns:

- Trade
- Date & Time
- Pair
- Setup
- Position
- Risk, %
- RR ratio
- Follow plan
- Win
- Profit, %
- Mistakes

Optional utility indicators:

- Artifact exists
- Screenshot count
- Last edited

### 2. Analytics

Derived from the Journal table, not manually maintained.

Main sections:

- Overview
  - Net profit %
  - Win rate
  - Average RR
  - Follow-plan %
  - Total trades
- Equity / profit trend
- Setups breakdown
- Positions breakdown
- Pair performance
- Time-based behavior
  - By day
  - By hour
- Mistakes analysis
- Discipline analysis

### 3. Setups

Gallery view inspired by the user reference.

Structure:

- `Setups` tab
  - Card grid
  - Cover image / diagram
  - Setup name
  - Empty state card to create a new setup
- `Stats` tab
  - Setup win rate
  - Average RR
  - Average profit %
  - Follow-plan %
  - Trade count
  - Common mistakes

Each setup acts as a reusable label in the ledger and a statistics bucket in analytics.

### 4. Positions

Compact stats table derived from trades.

Metrics by position:

- Position
- Trade amount
- Win rate, %
- Follow plan?
- Sum RR
- Profit

This view should feel like a clean operator dashboard rather than a spreadsheet export.

## Trade Artifact Overlay

## Purpose

A freeform page for deeper trade review, opened from the Journal table.

## Interaction Model

- Opens above the ledger as a floating overlay / large side sheet.
- Keeps the Journal visible behind a dim backdrop.
- Can be closed without losing table context.
- Sticky header includes:
  - Trade id
  - Pair
  - Date & time
  - Setup
  - Profit %
  - Close action

## Editing Model

Freeform, Notion-like content blocks with no rigid post-trade template.

Supported blocks in v1:

- Heading
- Text paragraph
- Checklist
- Callout
- Divider
- Single image
- Image gallery
- Timeframe chip / section marker

Expected usage:

- `HTF` section with chart screenshot and bias notes
- `M15` section with structure and scenario
- `M5` section with entry reasoning
- Review notes about execution, mistakes, and lessons

## Why Freeform Wins

The user wants open-ended thinking attached to a trade, not a forced template. The product should provide light scaffolding through blocks and timeframe chips, while keeping composition flexible.

## Data Model

### Core Entities

`Trade`
- id
- dateTime
- pair
- setupId
- position
- riskPercent
- rrRatio
- followPlan
- isWin
- profitPercent
- mistakeIds

`TradeArtifact`
- tradeId
- updatedAt
- blockOrder

`TradeArtifactBlock`
- id
- tradeId
- type
- payload
- sortOrder

`Setup`
- id
- name
- coverImage
- description

`Mistake`
- id
- name
- description

## Derived Metrics

### Journal Quick Stats

- Total trades
- Win rate
- Average RR
- Net profit %
- Follow-plan %

### Setups

- Trade count
- Win rate
- Average RR
- Average profit %
- Follow-plan %
- Mistake frequency

### Positions

- Total trades by long / short
- Win rate by position
- Follow-plan count
- Sum RR
- Profit %

### Discipline

- Follow-plan rate
- Win rate when following plan
- Win rate when not following plan
- Most frequent mistakes

## Visual System

## Direction

Use a light interface inspired by Scope360.

## UI Rules

- Background: white to very-light gray
- Surfaces: white cards with subtle border and soft shadow
- Border radius: 14px to 16px
- Accent color: blue for active states and neutral actions
- Semantic colors: green and red only for performance or result states
- Typography: clean grotesk such as Geist
- Dense but readable spacing for table-heavy desktop use

## Table Styling

- Thin row separators
- Strong hover state
- Neutral badges for setup and pair metadata
- Check states for `Follow plan` and `Win`
- Green / red only on RR and profit outcomes

## Setup Cards

- Larger preview image than Scope360 cards
- Clear title row
- Compact stat footer or hover detail
- Strong empty card for `+ New setup`

## Non-Goals for v1

- Mobile-first UX
- Social or shared journaling
- Broker sync / auto-import
- Advanced automation or AI summaries
- Complex template builders for artifacts

## Success Criteria

- A new trade can be entered in under 20 seconds.
- The ledger remains readable at 15 to 25 visible rows on desktop.
- Any trade can be opened into a rich artifact page in one click.
- Setup and position analytics always match the current ledger filters.
- The interface feels premium and calm, not like a spreadsheet clone.
