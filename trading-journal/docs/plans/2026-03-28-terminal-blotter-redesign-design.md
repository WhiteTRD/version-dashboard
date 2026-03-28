# Terminal Blotter Redesign Design

## Goal

Rebuild the trading journal into a dense, desktop-first trading desk inspired by the provided Variant reference, while preserving the current trade-entry data model and keeping analytics derived from the main trade ledger.

## Product Direction

- Use the Variant reference as visual DNA, not as a literal portfolio clone.
- Optimize for daily logging speed, scanability, and fast review of trades.
- Treat the journal as the operational center of the app.
- Keep trade input fields fixed to the current set of fields.
- Keep setups, pairs, and mistakes as separate editable catalogs.
- Derive all statistics from the main trade table instead of adding manual analytics inputs.

## Approved Approach

The product will follow the `Ultra-dense blotter` direction.

This means:

- The UI behaves like a trading terminal rather than a gallery of cards.
- The main screen is a dense blotter workspace with a right-side inspector.
- Most navigation remains inside one shared shell so the app feels like one desk.
- Visual style is sharp, contrast-heavy, and technical rather than soft or dashboard-generic.

## Information Architecture

### Core Workspace

The primary workspace is a `Blotter Workspace` made of:

- `Top Command Bar`
- `Left Rail`
- `Center Blotter`
- `Right Inspector`

### Left Rail

The left rail exposes the main product areas:

- `Blotter`
- `Review`
- `Setups`
- `Pairs`
- `Mistakes`
- `Analytics`

These areas should feel like operating modes inside the same desk, not disconnected websites.

### Blotter

The center blotter is the single source of truth.

It contains:

- dense sortable trade table
- persistent filtering controls
- fast selection behavior
- strong row status signals
- access to artifact/review state

### Right Inspector

Selecting a trade opens contextual details in a right-side inspector instead of a blocking modal.

The inspector is used for:

- quick field review
- editing the existing trade fields
- showing mistakes and linked setup/pair information
- showing artifact/review state

### Expanded Review Mode

When deeper analysis is needed, the selected trade can open into a full review canvas.

This canvas is not the default interaction. It is a secondary mode for post-trade analysis.

## Workflow

### Daily Logging

The expected day-to-day workflow is:

1. Open the blotter.
2. Filter or search the trade list.
3. Add a new trade through a quick-entry flow.
4. Select rows to inspect details without leaving context.
5. Open full review only when deeper annotation is needed.

### Interaction Rules

- Single click selects a row and updates the right inspector.
- Double click or `Enter` opens full review mode.
- Trade creation remains centered on the current trade fields.
- Filters remain visible as operator controls rather than hidden behind multiple dialogs.
- Keyboard-first interactions should be first-class in the redesign.

## Trade Data Model Constraints

The trade-entry data model must remain functionally aligned with the current fields:

- `date/time`
- `pair`
- `setup`
- `position`
- `risk %`
- `RR ratio`
- `follow plan`
- `win`
- `profit %`
- `mistakes`

No new required trade-entry fields should be introduced in this redesign.

## Catalog Model

### Setups

Setups remain a separate catalog section.

Requirements:

- setups are managed in their own section
- setups are selected from the trade entry form
- setup statistics are derived from the main ledger

Key derived metrics:

- trade count
- win rate
- average RR
- net profit %

### Pairs

Pairs remain a separate catalog section and must support categorization by market type.

Required pair attribute:

- `marketType` with values `FX` or `Crypto`

This enables statistics by:

- pair
- market type (`FX` vs `Crypto`)

### Mistakes

Mistakes remain a separate catalog section and continue to work as reusable trade tags for analytics and review.

## Analytics Model

Analytics remain fully derived from the main trade table and linked catalogs.

Required analytics views:

- win/loss statistics by pair
- win/loss statistics by direction
- win/loss statistics by setup
- win/loss statistics by market type (`FX` / `Crypto`)
- supporting metrics such as trade count, average RR, and net profit %

The design should make these derived views feel like intelligence panels, not generic KPI cards.

## Visual System

### Visual DNA

Borrow from the reference:

- near-black canvas
- visible grid structure
- mono navigation and metadata
- hard borders and thin dividers
- oversized, assertive headlines for framing
- restrained accent palette based on white, red, and yellow

### Product Translation

Translate the reference into a working trading tool:

- prioritize information density over decorative spacing
- use panel plates instead of soft cards
- minimize glow, blur, and rounded softness
- keep hover and selection states sharp and deliberate
- preserve strong readability for numerical data

### Color Semantics

- white: neutral structure and primary text
- red: loss, short bias, mistakes, negative pressure
- yellow: attention, tags, category markers, market-type cues
- green: may be used sparingly for positive numeric confirmation, but should not dominate the palette

## Screen Direction

### Blotter

- dense table-first layout
- sticky headers and key columns
- right inspector for selected trade
- operator-style filters and controls

### Analytics

- breakdown boards and tables instead of soft marketing cards
- emphasis on pair, setup, direction, and market-type performance

### Setups

- registry-first workspace rather than a gallery-first screen
- list and performance context should be visible together

### Pairs

- table-first catalog with `FX/Crypto` type and derived statistics

### Mistakes

- taxonomy-style list with usage and performance impact

### Review

- full-screen structured review canvas
- screenshots, notes, checklists, and timeframe reasoning remain available
- review stays secondary to the blotter workflow

## Non-Goals

- No expansion of required trade-entry fields
- No portfolio-style landing page behavior as the main UX
- No analytics manually entered outside the trade ledger
- No hiding core trading workflows behind decorative presentation

## Success Criteria

- The product feels like a serious trading desk, not a generic SaaS dashboard.
- Daily trade logging remains fast and low-friction.
- The blotter remains the clear operational center of the app.
- Setups, pairs, and mistakes remain manageable in separate sections.
- Analytics clearly expose win/loss and performance by pair, direction, setup, and `FX/Crypto`.
- The redesign is visually bold and clearly informed by the Variant reference without sacrificing utility.
