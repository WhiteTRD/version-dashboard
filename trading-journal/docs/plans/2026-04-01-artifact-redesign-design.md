# Artifact-First Redesign Design

## Goal

Rebuild the trading journal around artifact-driven entity views instead of side inspectors and split editor workspaces.

The application keeps its top-level sections as pages, but every concrete entity opens as a large centered artifact overlay above the current desk view.

## Product Direction

- Use real `shadcn/ui` and `shadcnblocks` components as the implementation base.
- Replace the current side-inspector and side-editor patterns with a single artifact interaction model.
- Keep `Journal`, `Setups`, `Pairs`, `Analytics`, and `Positions` as top-level pages.
- Convert `Trades`, `Setups`, and `Pairs` into artifact-backed entities.
- Leave `Positions` page-first in the first version.
- Keep the current data model unless the redesign strictly requires read-model additions for richer artifact display.

## Approved Approach

The redesign follows the `artifact-first registry pages` approach.

This means:

- Registry pages remain visible as the underlying workspace.
- Clicking an entity opens a large centered artifact above that page.
- Create flows use the same artifact container as edit/detail flows.
- The UI uses route-driven artifact state instead of local-only modal state.
- `shadcnblocks` provides the visual and structural base, then gets adapted to the product.

## Information Architecture

### Top-Level Pages

The app keeps these main pages:

- `Journal`
- `Analytics`
- `Setups`
- `Pairs`
- `Positions`

These remain normal routes and keep the shared shell.

### Artifact-Backed Entities

The following entities must open as artifacts:

- `Trades`
- `Setups`
- `Pairs`

`Positions` is explicitly excluded from the first artifact rollout.

### Registry Page Role

Each page becomes a registry or desk surface:

- `Journal` is the trade registry and operational desk.
- `Setups` is the playbook registry.
- `Pairs` is the instrument registry.
- `Analytics` remains a read-focused dashboard page.

The registry is always the base layer. The artifact is the focused layer.

## Navigation Model

### Artifact Opening Rules

- Clicking a table row or entity card opens the corresponding artifact.
- Creating a new trade, setup, or pair also opens an artifact in create mode.
- The current page remains visible below the overlay.

### Route-Driven State

Artifact state is encoded in the URL using search params in the first version.

Examples:

- `/journal?tradeId=123`
- `/journal?createTrade=1`
- `/setups?setupId=7`
- `/setups?createSetup=1`
- `/pairs?pairId=4`
- `/pairs?createPair=1`

This is required so that:

- browser `Back` closes the artifact naturally
- deep-linking to an entity works
- page refresh preserves the open artifact state
- the app avoids three separate client-only state machines

### Closing Rules

Artifacts close through:

- close button
- `Escape`
- backdrop click
- browser `Back`
- successful save when the flow is configured to return to the registry

Only one artifact may be open at a time.

## Artifact System

### Core Container

The artifact container uses `shadcn/ui Dialog` on desktop.

Requirements:

- large centered overlay
- approximately full-height, near full-width presentation
- darkened or blurred backdrop
- focus trap
- accessible keyboard support
- sticky header
- scrollable internal regions

`Sheet` is not the correct primary primitive because the desired interaction is not side-mounted.

### Shared Artifact Anatomy

All artifact types share the same structure:

1. `Header`
2. `Primary tabs`
3. `Main canvas`
4. `Context rail`

This keeps `trade`, `setup`, and `pair` views in one interaction language.

### Component Base

The artifact system should be built from real `shadcn/ui` primitives and `shadcnblocks` layouts.

Primary components:

- `Dialog`
- `Tabs`
- `ScrollArea`
- `Button`
- `Badge`
- `Separator`
- `Form`
- `Input`
- `Textarea`
- `Select`
- `Checkbox`
- `Alert`
- `Skeleton`
- `Table` or `Data Table`

Primary block categories:

- app shell / application shell
- data tables
- stats cards
- detail / quick-view patterns
- chart cards

The team may adapt the imported blocks after the original components are added, but the redesign must start from the actual block system rather than recreating approximations from scratch.

## Entity Designs

### Trade Artifact

The trade artifact is the richest artifact type and replaces both the current inspector and the current review entry flow.

Tabs:

- `Overview`
- `Evidence`
- `Review`
- `Related`

Expected content:

- trade headline with pair, result, and timestamp
- summary metrics such as RR, risk, profit, direction, follow-plan, and mistakes
- screenshot gallery and captions
- notes, checklist items, and timeframe logic
- linked setup and linked pair context

The current artifact editor content survives, but it moves into the artifact system instead of living beside a separate journal inspector.

### Setup Artifact

The setup artifact behaves like a playbook dossier rather than a split editor form.

Tabs:

- `Definition`
- `Gallery`
- `Performance`
- `Trades`

Expected content:

- setup name and description
- reference screenshots or visual examples
- derived performance metrics from the ledger
- linked trades that used the setup

### Pair Artifact

The pair artifact turns a registry item into an instrument dossier.

Tabs:

- `Overview`
- `Performance`
- `Trades`
- `Context`

Expected content:

- symbol and market type
- notes or operating constraints
- derived performance and trade history
- linked trades for that pair

## Page-Specific Changes

### Journal

- Remove the persistent right-side `TradeInspector`.
- Keep the trade table as the base registry surface.
- Opening a trade goes straight to the artifact.
- `New trade` opens a create artifact, not a side panel or docked entry pane.

### Setups

- Remove the current split registry/editor workspace pattern.
- Keep the setup registry page as the base layer.
- Opening a setup launches a setup artifact.
- `New setup` uses the same artifact system in create mode.

### Pairs

- Remove the current split editor and registry pattern.
- Keep the pairs registry page as the base layer.
- Opening a pair launches a pair artifact.
- `New pair` uses the same artifact system in create mode.

### Analytics

- Remains page-first in the first version.
- Uses `shadcnblocks` dashboard and metric components for the visual redesign.
- Does not open entity artifacts in the first rollout.

## Data and Loading Strategy

### Base Page Data

Registry pages continue to load the dataset needed to render the list or table.

### Artifact Data

The artifact may reuse already-loaded data for immediate open states, but it may also fetch a richer detail payload when the artifact requires fields that are not present in the registry row.

The system should allow these two phases:

- fast optimistic open with known row data
- enriched content after detail data resolves

## Loading, Empty, and Error States

### Loading

Artifacts must show `Skeleton` placeholders in:

- header
- context rail
- main content

### Error Handling

Artifact errors stay inside the artifact container and do not eject the user back to the page immediately.

Required states:

- load failure state with retry and close actions
- save failure state rendered inline via `Alert`
- not-found state with explicit close action

### Empty States

Each artifact tab needs deliberate empty states rather than blank panels.

Examples:

- no screenshots yet
- no linked trades
- no notes saved

## Accessibility and Interaction Rules

- artifact container traps focus while open
- `Escape` closes the artifact
- close action restores focus to the originating row or button when possible
- backdrop click closes the artifact unless the current form state requires confirmation
- registry scroll position must be preserved while the artifact is open

## Testing Strategy

The redesign needs regression coverage for both routes and interactions.

Required test areas:

- route tests for `journal`, `setups`, and `pairs` with open artifact params
- interaction tests for opening artifacts from row and button affordances
- close behavior through `Back`, `Escape`, and explicit close button
- create flows opening artifacts instead of side panels
- regression tests proving the old side inspector/editor patterns no longer render
- artifact loading and save error handling

## Non-Goals

- converting `Positions` to artifacts in the first release
- moving top-level pages into one mega-route
- keeping the current side inspector model alive as a fallback UI
- implementing approximated `shadcnblocks` clones instead of the real component base

## Success Criteria

- `Trades`, `Setups`, and `Pairs` all open in one consistent artifact system
- the artifact feels like a centered dossier, not a sidebar or drawer
- browser navigation works naturally with open artifacts
- the visual redesign is grounded in real `shadcn/ui` and `shadcnblocks`
- the app feels like one coherent system instead of separate editor patterns per page
