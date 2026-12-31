# Nivaan build plan

Marketplace rebuild of the half-finished MyStore app. Brand: **Nivaan**. Research: `docs/RESEARCH.md`. Architecture: `docs/SYSTEM_DESIGN.md`.

JSON is the primary catalog format. Seed files live in `data/catalog/*.json`, validated by JSON Schema, and load through the import pipeline. Excel/CSV is a secondary seller convenience.

Work proceeds one round at a time. Each item is checked off when implemented and tested.

---

## Architecture snapshot

- Next.js App Router, TypeScript, Tailwind, shadcn-style UI
- PostgreSQL + Prisma
- Domain modules under `src/modules`
- Catalog JSON API at `/api/v1`
- Cache: Redis or in-memory LRU
- Jobs: Postgres queue
- Payments/email/OAuth/OTP: sandbox by default

## Security snapshot

Argon2id, Zod everywhere, server-side price/stock, IDOR checks, CSRF origin check, CSP/headers, rate limits, hashed API keys, idempotent payments, audit log.

---

## Round 0 — Research and design

- [x] Read existing repo and list gaps
- [x] Write `docs/RESEARCH.md` (Amazon/Flipkart UX, Nivaan direction, JSON catalog)
- [x] Write `docs/SYSTEM_DESIGN.md` (modules, JSON schema, v1 API, import pipeline, scale)
- [x] Write `PLAN.md`

---

## Round 1 — Foundation, auth, security, data model

### 1.1 Tooling and TypeScript
- Approach: migrate JS app to TypeScript; add `typecheck`, `test`, `db:reset` scripts.
- Files: `tsconfig.json`, `package.json`, `vitest.config.ts`
- Tests: `pnpm typecheck` passes on empty module stubs

### 1.2 Environment and Docker
- Approach: `.env.example` with all keys; Compose for Postgres + Redis; app still runs with Postgres only.
- Files: `.env.example`, `docker-compose.yml`, `Dockerfile`
- Tests: ready check fails closed without DB

### 1.3 Prisma schema and indexes
- Approach: replace thin schema with marketplace model (users, sellers, catalog, variants, inventory, orders, payments, reviews, import jobs, API keys, jobs, audit).
- Files: `prisma/schema/*.prisma`, migrations
- Tests: migrate on empty DB

### 1.4 Infra: cache, queue, logger, rate limit
- Approach: interfaces with Redis/memory and Postgres queue.
- Files: `src/modules/infra/*`
- Tests: memory cache TTL; job claim skip-locked semantics

### 1.5 Auth and account security
- Approach: Argon2id, register, verify email (sandbox mailbox), login lockout, reset, optional TOTP, phone OTP sandbox, Google OAuth if keys else sandbox button, secure cookies.
- Files: `src/modules/identity/*`, `app/(auth)/*`, `app/api/auth/*`
- Tests: hash verify, lockout, reset token single-use, unauthorized admin

### 1.6 HTTP security
- Approach: security headers, CSP, CSRF origin check, Zod helper, request id.
- Files: `middleware.ts`, `src/modules/infra/security.ts`
- Tests: mutation without origin rejected in production mode; headers present

### 1.7 Health and observability
- Approach: `/api/health`, `/api/ready`, structured logs.
- Files: `app/api/health`, `app/api/ready`, `src/modules/infra/logger.ts`
- Tests: health 200

**Round 1 exit:** lint, typecheck, tests, build green. Auth flows work. Schema migrated.

---

## Round 2 — Catalog JSON, import pipeline, v1 API, storefront, search

### 2.1 JSON Schema and seed files
- Approach: write `data/catalog/schema/catalog.schema.json` and generate ~3000+ variants across categories into `data/catalog/products/*.json` plus brands, categories, sellers, reviews. Generated placeholder images.
- Files: `data/catalog/**`, `scripts/generate-catalog.ts`, `public/media/**`
- Tests: every seed file validates against the schema

### 2.2 Import pipeline
- Approach: canonical validate → map → dedupe → upsert. Sources: files, mock supplier HTTP JSON, JSON upload. Spreadsheet adapter secondary.
- Files: `src/modules/import/*`, `app/api/mock-supplier/v1/catalog/route.ts`
- Tests: invalid row reported, valid rows imported, re-import upserts, seed uses importer

### 2.3 Catalog API v1 + OpenAPI + API keys
- Approach: JSON list/detail/categories/brands/search/suggest, pagination/filter/sort, Swagger UI, hashed API keys, rate limits.
- Files: `app/api/v1/**`, `app/api/docs`, `src/modules/catalog/*`, `src/modules/search/*`
- Tests: pagination, filter, 401 on bad key for external, rate limit

### 2.4 Storefront shell and homepage
- Approach: Nivaan header (search, pincode, cart), category strip, hero, deals with countdown, rails, footer, light/dark, mobile bottom nav.
- Files: `components/store/*`, `app/(store)/page.tsx`
- Tests: homepage renders rails from catalog API/module

### 2.5 Listing, search, product page
- Approach: facets with counts, sort, autocomplete, PDP gallery/variants/MRP/offers/pincode/Buy Box/FBT/similar/reviews/Q&A.
- Files: `app/(store)/search`, `app/(store)/products/[slug]`, `app/(store)/c/[slug]`
- Tests: search typo, pincode estimate, variant stock

### 2.6 Bulk JSON import/export UI + CSV/XLSX secondary
- Approach: admin/seller upload JSON (primary), download JSON export, template; CSV/XLSX optional with same report.
- Files: `app/(seller)/seller/import`, `app/(admin)/admin/import`
- Tests: partial failure report

**Round 2 exit:** seeded catalog visible; search and PDP work; v1 API documented.

---

## Round 3 — Cart, checkout, payments, orders

### 3.1 Server cart + wishlist + save for later + compare
- Approach: persist cart for logged-in users; guest cart merges on login. Prices always from DB.
- Files: `src/modules/cart/*`, `app/(store)/cart`
- Tests: client price ignored

### 3.2 Checkout
- Approach: addresses, delivery promise, payment method, review. Idempotency key. Inventory reservation.
- Files: `src/modules/checkout/*`, `src/modules/inventory/*`, `app/(store)/checkout`
- Tests: concurrent reservation, expired reservation release, total mismatch ignored

### 3.3 Payments sandbox
- Approach: UPI/card/netbanking/COD; webhook HMAC; gift card and points.
- Files: `src/modules/payments/*`, `app/api/payments/webhook`
- Tests: duplicate webhook no double order; bad signature rejected

### 3.4 Orders, tracking, invoice, cancel
- Approach: timeline, mock AWB, PDF invoice, cancel before ship, confirmation email to mailbox.
- Files: `src/modules/orders/*`, `app/(store)/orders`
- Tests: customer cannot read another user's order

**Round 3 exit:** browse → cart → sandbox pay → order → invoice works with no keys.

---

## Round 4 — Sellers, admin, reviews, returns, notifications, loyalty

### 4.1 Seller onboarding and dashboard
- Approach: apply, inventory, orders, payouts view, JSON import.
- Files: `app/(seller)/**`, `src/modules/sellers/*`
- Tests: seller cannot edit another seller's SKU

### 4.2 Admin
- Approach: analytics, moderation, users, sellers, orders, coupons, banners, reviews, audit log, catalog sync.
- Files: `app/(admin)/**`
- Tests: customer blocked from admin APIs

### 4.3 Reviews, Q&A, returns
- Approach: verified purchase reviews with images, helpful votes, Q&A, return/replace/refund.
- Files: `src/modules/reviews/*`, `src/modules/returns/*`
- Tests: review only after delivery

### 4.4 Notifications, Plus, gift cards
- Approach: in-app + mailbox; Plus benefits; gift card redeem sandbox.
- Files: `src/modules/notifications/*`, `src/modules/loyalty/*`
- Tests: points ledger balances

**Round 4 exit:** seller and admin consoles usable; return flow works.

---

## Round 5 — Polish, performance, a11y, tests, README

- [ ] SEO metadata, sitemap, JSON-LD
- [ ] i18n-ready strings (en-IN default)
- [ ] Image caching headers, pagination everywhere
- [ ] Accessibility pass (focus, labels, contrast)
- [ ] Security tests (IDOR, CSRF, checkout tamper, webhook)
- [ ] `pnpm audit` clean or documented exceptions
- [ ] README: features, stack, setup, env, demo users, API, import
- [ ] Browser check desktop/mobile, light/dark
- [ ] Load notes in SYSTEM_DESIGN confirmed against indexes

**Round 5 exit:** lint, typecheck, tests, build green. README complete.

---

## Demo accounts (after seed)

Documented in README. Passwords hashed with Argon2id. Never commit `.env`.
