# Webapp MVP

This folder contains the Next.js MVP scaffold for the RPG sheet visualizer.

## Domain Mock Layer

- `src/types/` defines the core domain types for users, campaigns, character sheets, and HUD events.
- `src/lib/mock-data.ts` contains the initial in-memory dataset used for local development.
- `src/lib/domain.ts` provides pure helpers for login, sheet updates, HUD events, and basic campaign lookups.

The data layer is intentionally mock-first so the UI can be built and validated before wiring a real database.
