# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Neural Link** — webapp de RPG de mesa cyberpunk que substitui o fluxo antigo em Google Sheets. Permite login de jogadores, visualização de fichas, dashboard do mestre e HUD de eventos de sessão. O projeto é gerenciado pelo framework Synkra AIOX (v5.0.3).

Idioma do projeto: Português.

### Origem

O sistema original rodava em Google Apps Script + Google Sheets (código de referência em `Docs/`). A webapp é a migração para uma stack web moderna.

## Webapp Commands

Todos os comandos da webapp rodam de `webapp/`:

```bash
npm run dev       # Dev server (Next.js)
npm run build     # Production build
npm run lint      # ESLint
npm start         # Start production server
```

Não há script de typecheck configurado ainda. Para rodar manualmente:
```bash
npx tsc --noEmit
```

## Tech Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript 5**
- **Tailwind CSS v4** (via `@tailwindcss/postcss`)
- UI construída in-house, sem biblioteca de componentes externa
- Estética visual cyberpunk obrigatória (terminal, glow, scanlines, CRT)

## Architecture

### Navegação por estado (Single-Page)

A app usa client-side view switching via estado React — **não há rotas separadas por view**. O componente `CyberPortal` (`src/components/cyber-portal.tsx`) gerencia o estado `PortalView` que pode ser: `"login" | "dashboard" | "sheet" | "hud"`.

```
src/app/page.tsx              → renderiza CyberPortal
src/components/cyber-portal.tsx → gerencia estado de view e autenticação
src/components/login-view.tsx   → tela de login (boot sequence cyberpunk)
src/components/dashboard-view.tsx → roster de jogadores + resumo da sessão (GM only)
src/components/sheet-view.tsx   → ficha do personagem (stats, resources, notes)
src/components/hud-view.tsx     → feed de eventos + controles rápidos (GM only)
src/components/cyber-ui.tsx     → design system (Panel, Pill, Avatar, MetricCard, ProgressMeter, etc.)
```

### Fluxo de autenticação

Login mock com perfis hardcoded em `src/lib/mock-data.ts`. O mestre (`role: "master"`) vai para o Dashboard; jogadores vão direto para sua ficha.

### Camada de domínio

Existem **duas camadas paralelas** (tech debt conhecida):

| Camada | Arquivos | Estado |
|--------|----------|--------|
| **Mock (em uso)** | `src/lib/mock-data.ts` | Usada pelo UI — tipos como `LoginProfile`, `PlayerSheet`, `Tone`, `PortalView` |
| **Domain (preparada)** | `src/types/domain.ts` + `src/lib/domain.ts` | Tipos formais (`User`, `Campaign`, `CharacterSheet`, `HudEvent`, `DomainState`) + funções puras — pronta para substituir os mocks |

A mock layer usa `role: "master"` enquanto a domain layer usa `UserRole: "GM"` — alinhamento pendente.

### Jogadores da mesa

5 perfis: **mestre** (GM), **pacheco** (Fixer), **dante** (Infiltrador), **emmy** (Analista), **xuxu** (Suporte).

### Path Aliases

`@/*` → `./src/*` (configurado em `tsconfig.json`)

## Referência do sistema original (Docs/)

- `Docs/code.gs/` — Backend em Google Apps Script (login, manipulação de atributos, cura/dano)
- `Docs/cyberdeck.html .../` — Tela de login com estética CRT/terminal
- `Docs/hud.html .../` — HUD de hacking que o mestre ativa como evento na sessão

## Convenções

- Estética cyberpunk é regra — sem styling genérico de dashboard
- Imports absolutos via `@/`
- Tipos de domínio em `src/types/`, componentes de view em `src/components/`
- Conventional commits: `feat:`, `fix:`, `docs:`, `chore:` com ref de story quando aplicável
