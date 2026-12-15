# UI System Guide (MUI as Official Design System)

## Global Contracts

- Theme is the primary source of recurring visual and interaction decisions.
- `src/shared/components` is the official facade for App* primitives and global state components in product code.
- `src/shared/ui` remains the internal implementation layer for wrappers and composition.
- `theme.appTokens` defines semantic groups for:
  - `semantic` (`colors`, `states`, `typography.scale`, `spacing.scale`, `radius.scale`)
  - `surface`
  - `border`
  - `state`
  - `focus`
  - `density`
  - `spacing`
  - `typographyTokens`
  - `action`
- MUI component behavior is standardized through:
  - `components.defaultProps`
  - `components.styleOverrides`
  - `components.variants`

## Wrapper Layer (`ui/system`)

- `PageLayout`, `PageContainer`, `PageShell`, `SectionHeader`, `FormLayout`, `FormDialog`, `DataCard`, `EntityListCard`,
  `ResponsiveTable`, `ActionBar`, `FilterBar`, `MobileActions`, `InformativeMobileCard`,
  `EmptyState`, `LoadingState`,
  `ErrorState`, `ConfirmDialog`, `SelectableMobileRowCard`, `SettingsSectionCard`, `AppBox`.
- Wrappers support semantic composition through explicit props:
  - `density`
  - `surface`
  - `intent`
  - `layout` (when applicable, e.g. `public-auth`, `public-auth-card`, `dashboard-panel`, `dashboard-kpi`, `dashboard-compact`)
  - `marginTop` (bars/cards where needed)
- Rule: prefer wrappers for shared composition before adding route-local `sx`.
- Wrapper API policy:
  - visual customization must come from `theme` tokens/variants or wrapper contracts.
  - route layer should consume only `@/shared/components` (facade oficial) instead of direct `@mui/material` or `@/shared/ui/system`.
  - dashboard layouts are mapped to MUI variants by wrapper contract:
    - `DataCard layout="dashboard-panel"` -> `MuiCard variant="dashboardPanel"`
    - `DataCard layout="dashboard-kpi"` -> `MuiCard variant="dashboardKpi"`
    - `DataCard layout="dashboard-compact"` -> `MuiCard variant="dashboardCompact"`
  - `slotProps` is for functional/structural props (aria/data/handlers), not free-form visual styling.
  - `slotProps.<slot>.sx`, `slotProps.<slot>.className` and inline visual overrides are blocked.
  - spread root props are sanitized: `sx`, `style`, `className` and `classes` are not propagated as ad-hoc escapes.

## Public Core and Marketing Contract

- Public core (`PublicShell`, auth pages) must consume tokenized helpers from
  `src/shared/ui/public/publicUi.ts`.
- Auth pages should not reintroduce local visual overrides for recurring patterns.
- Marketing route (`LandingPage`) follows the same App* and theme token contracts.

## Guardrails

- `solid-surfaces-guard`: blocks transparency/backdrop regressions in `src`.
- `ui-system-exceptions-guard`: limits route-local visual tokens in public core and enforces helper
  usage in `PublicShell`.
- `ui-system-direct-mui-guard`: blocks direct imports of `Button`, `TextField`, `Card`, `Dialog`,
  `Snackbar`, `Alert` and `Container` in `src/**` outside wrapper internals and contract tests.
- `Box`, `Stack` and `Grid` are allowed as layout primitives.
- `ui-system-sx-usage-guard`: blocks `sx` usage in `src/**` outside wrapper internals.
- `ui-system-hardcode-visual-guard`: blocks visual hardcodes (`#hex`, spacing/radius in `px`, pixel transforms) outside theme.

## Change Policy

- If a style pattern repeats across screens, move it to:
  1. `theme.appTokens`
  2. MUI component override/variant
  3. `ui/system` wrapper contract
- Route-scoped styling should use semantic route classes (e.g. `.dashboard-account-page`,
  `.dashboard-view-admin`, `.dashboard-view-hydration`) and must not depend on `#view-*` selectors.
- If a pattern is intentionally exceptional, isolate it and document the reason.

## Breaking Contract (V2)

- Route-level composition must not depend on wrapper slot visual injection.
- Reusable visual behavior must be represented by semantic props/tokens.
- Dashboard/public/auth surfaces follow the same interaction/focus/density contracts.
