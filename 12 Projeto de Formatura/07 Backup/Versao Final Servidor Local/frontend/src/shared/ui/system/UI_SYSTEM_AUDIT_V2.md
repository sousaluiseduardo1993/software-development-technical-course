# UI Design System Audit V2

Date: 2026-04-15  
Scope: `src/**`

## Baseline Summary

- Direct MUI imports blocked components (`Button`, `TextField`, `Card`, `Dialog`, `Snackbar`, `Alert`, `Container`):
  - 15 occurrences in 14 files.
  - All occurrences are now restricted to wrapper internals and one contract test.
- `sx=` usage:
  - 20 occurrences, all concentrated in `src/shared/ui/system/*` wrapper internals.
- Visual hardcode scan (`#hex` and `Npx`):
  - 38 matches concentrated in token helpers and a small number of public/dashboard files.

## Violations and Migration Classification

### Critical

- Global governance gaps (previously): restrictions focused on `app/features` and did not enforce `shared/**`.
- Legacy alias bypass in `shared/ui/primitives` (`Alert`, `TextField`, `Card`, etc.) allowed non-facade imports.

### High

- Route-level exceptions in `LandingPage` and `PublicShell` (direct banned primitives and local `sx`) reduced governance coverage.
- Non-tokenized visual values concentrated in:
  - `src/shared/ui/public/publicUi.ts`
  - `src/features/marketing/pages/LandingPage.tsx`
  - `src/features/dashboard-shell/components/dashboardStyleUtils.ts`
  - `src/features/dashboard-shell/components/HomeHydrationQuickActions.tsx`
  - `src/features/dashboard-shell/components/HomeUpcomingEventsCard.tsx`
  - `src/features/hydration/components/HydrationStatusCard.tsx`
  - `src/shared/ui/system/DataCard.tsx`

### Medium

- Contract consistency drift risk in wrapper-adjacent shared modules that imported primitive aliases directly.
- Repetition of interaction spacing values in dashboard/public helpers.

## Migration Waves

- Wave 1 (priority): Auth + Dashboard + Admin
  - Enforce global governance, remove direct banned primitives in routes, harden wrappers and shared contracts.
- Wave 2: Account + operational entities
  - Eliminate remaining hardcoded visual values and converge on App* + wrapper contracts.
- Wave 3: Public/Marketing finalization
  - Remove temporary exceptions and validate full governance coverage across public + marketing.

## Acceptance Tracking

- [x] Global audit generated and versioned.
- [x] Direct banned MUI imports restricted to wrapper internals + contract test.
- [x] `sx` reduced to wrapper internals.
- [x] Landing/public exception paths migrated to contract-safe primitives.
- [ ] Residual visual hardcodes outside theme fully eliminated.
