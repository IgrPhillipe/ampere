# Front-end

> Web interface for entering electrical project data and viewing the demand calculation.

**Stack:** React 19, Vite 8, TypeScript 6, TanStack Router, TanStack Query 5,
TanStack Table 9, Zustand, Zod 4, React Hook Form, ky, Tailwind CSS 4,
shadcn/ui on Base UI, MSW

---

## Purpose

- Guided form for entering the project parameters (building type, consumer units, installed loads)
- Display of the demand calculation result with traceability of the applied rules
- Accessible interface for external designers and analysts

---

## How to Run

Requirements: **Node 24+** (version pinned in `.nvmrc`) and **pnpm**.

```bash
cd app/front
cp .env.example .env
pnpm install
pnpm dev
```

The application starts at `http://localhost:5173`. The Vite proxy forwards
calls to `/api` to `http://localhost:8080`, where the Spring Boot back end runs.

By default the front end consumes the real API. With `VITE_ENABLE_MSW=true`, MSW
responds in its place only in the login and project listing flows. Main
test users (the full list and the scenarios are in
[`docs/produto/dados-de-demonstracao.md`](../../docs/produto/dados-de-demonstracao.md)):

| Email | Password | Role |
| :--- | :--- | :--- |
| `user@ampere.com` | `senha@123` | user |
| `admin@ampere.com` | `senha@123` | admin |
| `conferente@ampere.com` | `senha@123` | admin |
| `revisor@ampere.com` | `senha@123` | reviewer |

`user` is the designer, `reviewer` is the analyst and `admin` does what both do
and takes care of the normative tables.

---

## Commands

| Command | What it does |
| :--- | :--- |
| `pnpm dev` | development server and route tree generation |
| `pnpm validate` | formats, fixes lint and checks types; required before the PR |
| `pnpm test` | runs the Vitest tests |
| `pnpm type-check` | checks types |
| `pnpm build` | type-check and production bundle |
| `pnpm lint` | Biome and ESLint, without fixing |
| `pnpm preview` | serves the production build locally |

The `pre-push` hook runs `pnpm validate:ci`, which only checks, when `app/front`
has changed, and `./mvnw validate` when `app/back` has changed.

---

## Environment Variables

| Variable | Required | Description |
| :--- | :--- | :--- |
| `VITE_API_URL` | No (default `/api`) | API base URL |
| `VITE_PROXY_TARGET` | No (default `http://localhost:8080`) | target of the `/api` proxy in development |
| `VITE_ENABLE_MSW` | No (default `false`) | turns on the MSW mocks in place of the real API |

`src/config/config.ts` validates the variables at startup. Import `AppConfig`
from `@config`; do not read `import.meta.env` directly. The `VITE_` prefix is
required.

---

## Documentation

| Document | Content |
| :--- | :--- |
| [Conventions](../../docs/tecnico/convencoes-front.md) | structure, names and aliases, layers, routing, auth, errors, theme and the recipes for feature, service, route and component |
| [Design system](../../docs/tecnico/design-system-front.md) | Neoenergia identity, tokens, components, navigation, logo and visual checklist |
| [`.migration/`](.migration/) | record of the ports from Radix to Base UI |

General technical documentation: [`docs/tecnico/README.md`](../../docs/tecnico/README.md)
Central README: [`README.md`](../../README.md)

---

## Structure

```
src/
├── components/     ui/ (shadcn), form/, layout/, shared
├── config/         validated environment variables
├── features/       domains: pages, components, schemas, store
├── lib/            http, queryClient, api-error, route-guard, utils
├── mocks/          MSW
├── providers/      global providers
├── routes/         TanStack Router (file-based routing)
├── services/       API layer, one folder per entity
└── styles/         tokens.css + global styles in index.css
```
