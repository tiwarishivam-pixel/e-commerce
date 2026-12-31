# Nivaan

Nivaan is an original Indian marketplace. It borrows proven shopping patterns from Amazon and Flipkart (search-first header, MRP/discount grammar, Buy Box, pincode delivery, UPI/COD) without using their names, logos, or assets.

## Features

- Customer, seller, and admin roles
- Secure auth: Argon2id, email verification, reset, OTP sandbox, optional 2FA
- JSON-first catalog with a versioned `/api/v1` API
- Search, product pages, cart, sandbox checkout, orders
- Shopping assistant, compare, live shopping, visual search, voice search, rewards
- 360 product viewer, group deals, order tracking map, delivery slots
- Reviews, Q&A, returns, Plus, gift cards, seller and admin consoles
- Command-K, guided tour, one-click demo logins, PWA shell
- Sandbox payments and mailbox so the app runs with no paid keys

## Screenshots

![Homepage on desktop](docs/screenshots/home-desktop.png)

![Product page](docs/screenshots/product.png)

![Homepage on a narrow screen](docs/screenshots/home-mobile.png)

![Login with demo accounts](docs/screenshots/login.png)

## Dependency audit

`pnpm audit --prod` currently reports transitive advisories in Next.js, Auth.js, and Prisma tooling. Direct app code does not add those packages. Recheck after upgrading Next and Prisma.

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

One-click demo buttons are on `/login`.

| Role     | Email                | Password    |
| -------- | -------------------- | ----------- |
| Admin    | admin@nivaan.local   | Market#2026 |
| Seller   | seller@nivaan.local  | Market#2026 |
| Customer | shopper@nivaan.local | Market#2026 |

## Environment

See `.env.example`. Real Razorpay, Stripe, SMTP, Google OAuth, Meilisearch, and OpenAI keys are optional. Sandbox and mock AI defaults need no keys.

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
