# PRD - Neural Link

## Visao Geral

**Neural Link** e uma webapp de RPG de mesa cyberpunk que substitui o fluxo antigo em Google Sheets. Permite login de jogadores, visualizacao e edicao de fichas, dashboard do mestre com gestao de players, catalogo de equipamentos (CROMOS) e HUD de eventos de sessao.

Origem: sistema original em Google Apps Script + Google Sheets (codigo de referencia em `Docs/`).

## Direcao Visual

- Estetica cyberpunk obrigatoria inspirada em terminais de hacking e HUDs sci-fi
- Linguagem visual: glow, scanlines, CRT, gradientes verdes sobre fundo preto
- Design system proprio construido in-house (`cyber-ui.tsx`) — sem biblioteca de componentes externa
- Tons de cor por jogador: cyan, lime, magenta, amber

## Stack Tecnica

| Tecnologia | Versao |
|------------|--------|
| Next.js | 16 (App Router) |
| React | 19 |
| TypeScript | 5 |
| Tailwind CSS | v4 (via `@tailwindcss/postcss`) |
| Persistencia | Mock data local (preparado para backend) |

## Arquitetura

### Navegacao por Estado (Single-Page)

A app usa client-side view switching via estado React — sem rotas separadas. O componente `CyberPortal` gerencia o estado `PortalView`.

```
PortalView: "login" | "dashboard" | "sheet" | "hud" | "cromos"
```

### Estrutura de Componentes

```
src/app/page.tsx                → renderiza CyberPortal
src/components/cyber-portal.tsx → estado central, autenticacao, CRUD, BroadcastChannel
src/components/login-view.tsx   → tela de login (boot sequence cyberpunk)
src/components/dashboard-view.tsx → roster + CRUD de players (GM only)
src/components/sheet-view.tsx   → ficha editavel do personagem
src/components/hud-view.tsx     → feed de eventos + broadcast (GM only)
src/components/cromos-view.tsx  → catalogo CROMOS com CRUD (GM only)
src/components/cyber-ui.tsx     → design system (Panel, Pill, Avatar, ProgressMeter, etc.)
src/lib/mock-data.ts            → tipos, formulas, dados mock, factory functions
src/types/domain.ts             → tipos formais (preparados para migracao)
src/lib/domain.ts               → funcoes puras de dominio
```

### Cross-Tab Sync

Toda mutacao de estado e sincronizada entre abas via `BroadcastChannel("mesa-rpg-sync")`. Mensagens: `stat-change`, `resource-change`, `reset-stats`, `sheet-update`, `player-create`, `player-delete`, `broadcast-event`, `cromos-create`, `cromos-update`, `cromos-delete`.

## Usuarios

| Role | Handle | Descricao | Acesso |
|------|--------|-----------|--------|
| **GM (Mestre)** | `mestre` | Controla sessao, gerencia players e equipamentos | Dashboard, Sheet (qualquer), HUD, CROMOS |
| **Player** | `pacheco`, `dante`, `emmy`, `xuxu` | Acessa e edita sua propria ficha | Sheet (propria) |

## Features Implementadas

### F1 — Cyberdeck Login [P0] ✅

Login mock com perfis hardcoded. Boot sequence animado cyberpunk. GM vai para Dashboard; players vao direto para sua ficha.

### F2 — Player Sheet [P0] ✅

Ficha completa do personagem com:
- **Info editavel**: nome, funcao, status, prompt/objetivo, idade, origem, level
- **Atributos** (VIT, AGI, INT, FOR): botoes +1/-1, sem limite maximo
- **6 Recursos derivados**: Vida, Sanidade, PE, PC, PD, Capacidade Neural
- **Status textual por recurso**: mensagens contextuais (ex: `<<CYBERPSICOSE IMINENTE>>`)
- **Sweet Spot / Carga Neural**: indicador visual de overclock
- **Pericias** (16): com nivel, contagem de dados, pontos disponiveis
- **Conhecimentos** (8): toggle adquirido/nao adquirido
- **Chrome — Implantes**: lista com tracking code, tipo, CN cost, bonus
- **Inventario + Creditos**: itens com quantidade e valor
- **Habilidades**: passivas e ativas com custo PE e indicador de uso
- **Notes**: CRUD (adicionar, remover) pelo player
- **Heal/Damage**: painel exclusivo do mestre para aplicar cura/dano
- **Reset Attributes**: botao do mestre para resetar stats para base 1
- **Broadcast Messages**: feed de mensagens do GM visivel na ficha do player

### F3 — GM Dashboard [P0] ✅

- Grid 2x2 de cards de jogadores com: avatar, nome, role, status, level, barras de recurso, atributos, reputacao
- **CRUD de Players**: botao "+ novo player" com formulario (handle, senha, personagem, funcao, tom visual), botao "remover" com confirmacao inline
- Botao "editar ficha" que navega para a sheet do player
- Resumo de sessao: missao, ameaca, localizacao

### F4 — HUD View [P1] ✅

Feed de eventos com broadcast para todos os players. Controles rapidos do mestre. Eventos com timestamp, titulo, detalhe e tom de cor.

### F5 — CROMOS Database [P1] ✅

Catalogo completo de 41 itens (opticos, proteses, armaduras, neurais, chips, armas, utilidades) com:
- **Busca** por nome/tracking code
- **Filtros** por tipo e classificacao (PADRAO/COMERCIAL/MILITAR/SECRETO)
- **CRUD completo**: criar, editar, deletar com confirmacao inline
- Campos: nome, tracking code, tipo, fabricante, classificacao, custo CN, preco, bonus, serial, descricao

### F6 — Sistema de Formulas [P0] ✅

Formulas extraidas do sistema original em Google Sheets:

| Formula | Expressao |
|---------|-----------|
| Vida max | `30 + VIT * 2` |
| Sanidade max | `ROUND(5 + (10 + INT) / 2)` |
| PE max | `10 + INT * 2` |
| PC max | `ROUND(5 + (VIT + INT) / 3)` |
| PD max | `ROUND(5 + (VIT + AGI) / 3)` |
| CN max | `30 + 15 * (level - 1)` |
| Sweet Spot | `20 + 10 * (level - 1)` |
| Budget Atributos | Lv1: `16`, Lv2+: `13 + 3 * level` |
| Budget Pericias | Lv1: `5`, Lv2+: `6 + level` |
| Dados por Pericia | Lv0: 0d, Lv1-4: 1d, Lv5: 2d |
| Slots Conhecimento | `1 + floor(INT / 5)` |

Alterar atributos recalcula automaticamente os maximos de recursos derivados.

### F7 — Edicao de Ficha pelo Player ✅

Qualquer usuario (player ou mestre) pode editar:
- Info do personagem (nome, funcao, status, prompt, idade, origem, level)
- Notes (adicionar/remover)

O mestre tem acesso adicional a:
- Heal/Damage em qualquer recurso
- Reset de atributos
- CRUD de players

### F8 — Cross-Tab Sync ✅

Todas as mutacoes sao propagadas via BroadcastChannel para sincronizacao em tempo real entre abas do navegador.

## Jogadores da Mesa

| Handle | Personagem | Classe | Level | Tone |
|--------|-----------|--------|-------|------|
| pacheco | Pacheco // Ghostline | Fixer | 3 | cyan |
| dante | Dante // Black Relay | Infiltrador | 2 | lime |
| emmy | Emmy // Pulse Archive | Analista | 2 | amber |
| xuxu | Xuxu // Neon Circuit | Suporte | 2 | magenta |

## Tech Debt Conhecida

| Item | Descricao | Impacto |
|------|-----------|---------|
| Dual layer de tipos | `mock-data.ts` (em uso) vs `domain.ts` (preparada) | Alinhamento pendente |
| Role naming | Mock usa `"master"`, domain usa `"GM"` | Inconsistencia |
| PortalView location | Tipo vive em `mock-data.ts` ao inves de `src/types/` | Organizacao |
| Autenticacao mock | Login com senhas hardcoded | Seguranca zero |
| Persistencia | Todo estado e em memoria (React state) | Dados perdidos no refresh |

## Proxima Fase

### Curto Prazo (P0)
- [ ] Vincular level aos atributos (budget de pontos depende do level, recalcular ao mudar level)
- [ ] CRUD de pericias e conhecimentos pelo player/mestre
- [ ] CRUD de inventario e cyberware na ficha
- [ ] Persistencia local (localStorage ou IndexedDB) para nao perder dados no refresh

### Medio Prazo (P1)
- [ ] Autenticacao real (substituir login mock por auth com JWT/sessions)
- [ ] Backend com persistencia (Supabase ou similar)
- [ ] Migracao para domain types (`domain.ts` substituir `mock-data.ts`)
- [ ] CRUD de habilidades na ficha
- [ ] Sistema de reputacao editavel

### Longo Prazo (P2)
- [ ] Migracao de dados das planilhas originais
- [ ] Publicacao de eventos HUD em tempo real (WebSocket/SSE)
- [ ] Role-based access control completo (ADMIN, GM, PLAYER)
- [ ] Historico de sessoes e log de eventos persistente
- [ ] Mobile-first responsive refinement

## Criterios de Sucesso

- A mesa valida a direcao visual e o fluxo de navegacao ✅
- Views de GM e player sao distintas e uteis ✅
- Mestre consegue gerenciar players (criar, editar, remover) ✅
- Players conseguem editar sua propria ficha ✅
- Formulas do sistema original estao fielmente reproduzidas ✅
- Catalogo CROMOS e funcional com CRUD ✅
- Estrutura da app esta pronta para receber auth, API e persistencia sem redesenhar o UI ✅
