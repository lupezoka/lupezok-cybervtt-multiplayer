# webapp — Technical Context

Product requirements: `docs/prd.md`

## Stack
- Next.js 16 (App Router) + React 19 + TypeScript 5
- Tailwind CSS v4 (via `@tailwindcss/postcss`)
- No external component library; UI is built in-house

## Path Aliases
- `@/*` → `./src/*` (configured in `tsconfig.json`)

## Architecture
Single-page app with client-side view switching (no per-view routes).

```
src/app/page.tsx              → renders CyberPortal
src/components/cyber-portal.tsx → manages view state (login, dashboard, sheet, hud)
src/components/cyber-ui.tsx     → shared UI primitives (cyberpunk design system)
src/components/login-view.tsx
src/components/dashboard-view.tsx
src/components/sheet-view.tsx
src/components/hud-view.tsx
```

## Domain Layer
- Types: `src/types/domain.ts` (re-exported via `src/types/index.ts`)
- Mocks: `src/lib/mock-data.ts` (profiles, sheets, events — to be replaced by real persistence)
- Helpers: `src/lib/domain.ts` (pure functions, future migration points)

## Key Types
- `UserRole`: `"ADMIN" | "GM" | "PLAYER"`
- `PortalView`: defined in `mock-data.ts` — controls which view CyberPortal renders
- `CharacterSheet`, `Campaign`, `HudEvent`: core domain entities

## Known Tech Debt
- Mock layer uses `role: "master"` string while domain types define `UserRole: "GM"` — alignment pending
- `PortalView` type lives in `mock-data.ts` instead of `src/types/`

## Scripts
- `npm run dev` — start dev server
- `npm run build` — production build
- `npm run lint` — ESLint
- No typecheck script configured yet

## Conventions
- Preserve cyberpunk visual language; no generic dashboard styling
- Absolute imports via `@/` prefix
- All domain types in `src/types/`, all view components in `src/components/`
