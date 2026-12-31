# Nivaan architecture

This is the folder map and request flow for developers. Runtime scale, catalog JSON, and APIs are in `docs/SYSTEM_DESIGN.md`. Visual tokens are in `docs/RESEARCH.md`.

## Principles

- One domain per folder under `src/modules`.
- A module owns its UI, API handlers, services, validation, types, and tests.
- `app/` files stay thin: they read params and call a module.
- Shared UI lives only in `src/ui`.
- Shared server plumbing lives only in `src/server`.
- No clever abstractions. Prefer a named function over a framework-inside-the-framework.
- Types cross module boundaries through `types.ts` and Zod schemas, not through Prisma models leaked into the UI.

## Folder map

```
app/                          Next.js routes (pages and route.ts re-exports)
  (store)/                    Shopper pages
  (auth)/                     Login, register, reset
  (seller)/                   Seller console
  (admin)/                    Admin console
  api/                        HTTP entry points
    v1/                       Versioned JSON Catalog API
    mock-supplier/            Default JSON supplier for sync
src/
  modules/
    identity/                 Accounts, sessions, 2FA, OTP
    catalog/                  Products, categories, brands, PDP data
    search/                   Query, suggest, facets
    cart/                     Cart, save for later, wishlist, compare
    checkout/                 Address, delivery, place order
    orders/                   History, tracking, cancel, invoice
    payments/                 Sandbox / provider adapters, webhooks
    inventory/                Reservations, stock decrement
    sellers/                  Onboarding, listings, payouts view
    reviews/                  Ratings, reviews, Q&A
    returns/                  Return, replace, refund
    notifications/            In-app + email outbox
    loyalty/                  Plus, points, gift cards
    import/                   JSON pipeline, supplier sync, CSV/XLSX
    admin/                    Moderation, banners, audit
    infra/                    Health, jobs worker hooks used by many modules
  ui/                         Buttons, inputs, price, rating chip, layout primitives
  server/                     db, cache, queue, logger, rate-limit, security headers
data/catalog/                 Seed JSON + schema
prisma/                       Schema and migrations
scripts/                      Seed, catalog generate, worker
docs/                         Research, system design, architecture
tests/                        Cross-module security and e2e-style tests
```

Each module looks like this:

```
src/modules/catalog/
  ui/                         React components for this domain
  api/                        Handler functions (not Next.js files)
  services/                   Business logic and DB access
  validation/                 Zod schemas
  types.ts
  catalog.test.ts
```

`app/api/v1/products/route.ts` imports `listProductsHandler` from `src/modules/catalog/api`. The handler parses input, checks auth if needed, calls a service, and returns JSON.

## How a request flows

### Shopper opens a product page

```
Browser
  → app/(store)/p/[slug]/page.tsx
    → modules/catalog/services/getProductBySlug
      → src/server/db (Prisma)
      → src/server/cache (slug key)
    → modules/catalog/ui/ProductDetail
      → src/ui (Price, RatingChip, Button)
```

The page does not compute price or stock itself. It renders what the catalog service returns.

### External client lists products

```
GET /api/v1/products?category=mobiles&page=1
  → middleware (request id, rate limit, API key if external)
  → app/api/v1/products/route.ts
    → modules/catalog/api/list-products
      → modules/catalog/validation/list-query
      → modules/catalog/services/listProducts
  ← JSON { data, page, pageSize, total, totalPages }
```

### Place order

```
POST /api/checkout/place  (Idempotency-Key)
  → identity session required
  → modules/checkout/api/place-order
    → recompute cart prices from DB
    → modules/inventory reserve stock
    → modules/payments sandbox or provider
    → modules/orders create order + events
    → modules/notifications enqueue email
  ← JSON order
```

Client totals are ignored. See `docs/SYSTEM_DESIGN.md` for inventory and payment detail.

### Catalog seed / import

```
data/catalog/*.json  or  mock supplier JSON  or  JSON upload
  → modules/import/services/runImport
    → validate JSON Schema + Zod
    → dedupe by externalId and SKU
    → upsert catalog tables
    → refresh search vector, bust cache
  ← ImportJob + row errors
```

## Naming

- Folders and files: `kebab-case` (`list-products.ts`, `rating-chip.tsx`).
- React components: `PascalCase`.
- Functions: `camelCase` verbs (`listProducts`, `reserveStock`).
- Types: `PascalCase` (`ProductCardModel`).
- Env vars: `SCREAMING_SNAKE`.
- API JSON fields: `camelCase`.
- DB tables: Prisma model names (`ProductVariant`).

## What not to do

- Do not put business rules in `app/` pages.
- Do not import another module’s `services` internals; use that module’s public service functions.
- Do not add a second UI kit.
- Do not commit `.env`.
