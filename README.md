# Nivaan

Nivaan is an original Indian marketplace. It borrows proven shopping patterns from Amazon and Flipkart (search-first header, MRP/discount grammar, Buy Box, pincode delivery, UPI/COD) without using their names, logos, or assets.

## Features

- Customer, seller, and admin roles
- Secure auth: Argon2id, email verification, reset, OTP sandbox, optional 2FA
- JSON-first catalog with a versioned `/api/v1` API
- Search, product pages, cart, checkout, orders (built round by round)
- Sandbox payments and mailbox so the app runs with no paid keys

## Stack

Next.js App Router, TypeScript, Tailwind, Prisma, PostgreSQL, NextAuth, Zod, Vitest.

## Module structure

```
app/                    Thin Next.js routes
src/modules/<domain>/   UI, API handlers, services, validation, types, tests
src/ui/                 Shared UI kit
src/server/             DB, cache, queue, logger, security
data/catalog/           Seed JSON + JSON Schema
```

Read `docs/ARCHITECTURE.md` and `CONTRIBUTING.md` before adding a module.

## Setup

```bash
pnpm install
cp .env.example .env
# Postgres must be running; DATABASE_URL is in .env.example
pnpm db:reset
pnpm dev
```

Optional full stack: `docker compose up -d` for Postgres and Redis.

## Demo accounts

| Role  | Email              | Password    |
| ----- | ------------------ | ----------- |
| Admin | admin@nivaan.local | Market#2026 |

Seller and shopper accounts are added when the catalog seed lands.

## Environment

See `.env.example`. Real Razorpay, Stripe, SMTP, Google OAuth, and Meilisearch keys are optional. Sandbox defaults need no keys.

## Catalog API

- `GET /api/v1/products`
- `GET /api/v1/products/:slug`
- `GET /api/v1/categories`
- `GET /api/v1/brands`
- `GET /api/v1/search`
- Docs: `/api/docs`

JSON is the primary catalog format. Seed files live in `data/catalog/` and load through the import pipeline.

## Scripts

| Command          | Purpose          |
| ---------------- | ---------------- |
| `pnpm dev`       | Dev server       |
| `pnpm lint`      | ESLint           |
| `pnpm format`    | Prettier         |
| `pnpm typecheck` | TypeScript       |
| `pnpm test`      | Vitest           |
| `pnpm build`     | Production build |
| `pnpm db:reset`  | Migrate and seed |
