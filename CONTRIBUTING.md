# Contributing to Nivaan

## Setup

```bash
pnpm install
cp .env.example .env
# start Postgres (local install or docker compose up -d postgres)
pnpm db:reset
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). Demo users are listed in the README after seed.

Useful commands:

| Command             | What it does                           |
| ------------------- | -------------------------------------- |
| `pnpm dev`          | Next.js dev server                     |
| `pnpm lint`         | ESLint                                 |
| `pnpm format`       | Prettier write                         |
| `pnpm format:check` | Prettier check                         |
| `pnpm typecheck`    | `tsc --noEmit`                         |
| `pnpm test`         | Vitest                                 |
| `pnpm build`        | Production build                       |
| `pnpm db:reset`     | Migrate and import `data/catalog` JSON |

CI runs lint, format check, typecheck, tests, and build on every push and pull request.

## Conventions

- TypeScript everywhere in new code.
- One module per domain under `src/modules/<name>`.
- Small files. If a file does two jobs, split it.
- Validate every write with Zod in `validation/`.
- Check authorization in the service or API handler, not only in middleware.
- Use `src/ui` for shared controls. Domain-specific UI stays in the module.
- Comments only when the logic is not obvious (money in paise, reservation expiry, idempotency).
- Do not commit secrets, `.env`, or generated `.next`.

Read `docs/ARCHITECTURE.md` before adding files.

## Add a new module

1. Create `src/modules/<name>/` with `ui/`, `api/`, `services/`, `validation/`, `types.ts`, and `<name>.test.ts`.
2. Put Zod schemas in `validation/`. Export inferred types from `types.ts` if the UI needs them.
3. Put DB and business rules in `services/`. Services return plain objects, not `NextResponse`.
4. Put HTTP handlers in `api/`. Handlers parse, authorize, call a service, return JSON.
5. Add a thin route in `app/api/.../route.ts` that exports the handler.
6. Add tests next to the module for validation and service rules.
7. Run `pnpm lint && pnpm typecheck && pnpm test`.

## Add a new page

1. Create the route under `app/(store)/`, `app/(seller)/`, or `app/(admin)/`.
2. The page loads data by calling a module service (server) or a module API (client).
3. Compose UI from the module’s `ui/` folder and `src/ui`.
4. Keep the page file short: fetch, handle not-found, render.

## Add a new API endpoint

1. Add a Zod schema in the module `validation/` folder.
2. Add a service function.
3. Add a handler in `api/` that:
   - parses JSON or query with the schema
   - checks session, role, or API key
   - calls the service
   - returns `{ data }` or `{ error: { code, message, requestId } }`
4. Re-export it from `app/api/.../route.ts`.
5. If it is part of `/api/v1`, update the OpenAPI document in `src/modules/catalog/api/openapi.ts`.
6. Add a test for validation failure and the success path.

## Catalog data

JSON is the primary format. Edit or add files under `data/catalog/` and keep them valid against `data/catalog/schema/catalog.schema.json`. Load them with `pnpm db:reset` or the admin import screen. CSV/XLSX is a secondary seller path and is converted to the same JSON model before import.
