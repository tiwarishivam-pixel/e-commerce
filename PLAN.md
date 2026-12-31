# Nivaan build plan

Marketplace rebuild of the half-finished MyStore app. Brand: **Nivaan**.

This plan is the single checklist for every owner instruction:

- Research Amazon/Flipkart UX and record it in `docs/RESEARCH.md`
- Scalable system design in `docs/SYSTEM_DESIGN.md`
- JSON-first, API-first **own** catalog (no marketplace scraping)
- Seed JSON in `data/catalog/*.json` + JSON Schema, loaded through the import pipeline
- Versioned Catalog API (`/api/v1`) with OpenAPI, API keys, rate limits
- Pluggable JSON supplier importer + mock supplier; JSON bulk import/export primary; Excel/CSV secondary
- Flipkart + Amazon blended UI/UX, typography, colours, density; own name and logo
- Modular, beginner-friendly codebase (`docs/ARCHITECTURE.md`, `CONTRIBUTING.md`)
- High security (OWASP, Argon2id, Zod, IDOR checks, CSRF, CSP, server-side checkout)
- Flagship demo polish: next-gen features that go beyond Amazon/Flipkart, all working without paid keys
- LLM features behind a provider interface with a deterministic mock; real keys via env
- Demo experience: one-click logins, rich seed data, guided tour, README screenshots
- Round-by-round build, green lint/typecheck/test/build, GitHub pushes

Work proceeds one round at a time. Each item is checked off when implemented and tested.

---

## Locked decisions

| Topic          | Decision                                                                                                            |
| -------------- | ------------------------------------------------------------------------------------------------------------------- |
| Brand          | Nivaan. No Amazon/Flipkart logos, trademarks, or copied assets                                                      |
| Catalog source | Own Postgres DB. JSON files + mock supplier. No external product APIs                                               |
| Catalog format | JSON primary. CSV/XLSX secondary for sellers                                                                        |
| Catalog access | Storefront and partners use `/api/v1` JSON (pagination, filter, sort)                                               |
| Visual system  | Flipkart-style blue header + yellow/orange CTAs; Amazon-style dense grids and Buy Box                               |
| Fonts          | Inter (UI/prices), Roboto fallback, Noto Sans Devanagari. Ember and Flipkart brand fonts are proprietary            |
| Themes         | Light and dark                                                                                                      |
| Code layout    | `src/modules/<domain>` owns ui, api, services, validation, types, tests. Shared kit in `src/ui`. Thin `app/` routes |
| Money          | Integer paise. Server recomputes every checkout total                                                               |
| Local run      | Postgres required. Redis/Meilisearch/Razorpay/SMTP/Google optional with sandbox fallbacks                           |
| AI             | `AiProvider` interface. Default deterministic mock. `OPENAI_API_KEY` optional                                       |
| Demo           | One-click customer/seller/admin login, guided tour, seeded catalog and orders                                       |

Docs: `docs/RESEARCH.md`, `docs/SYSTEM_DESIGN.md`, `docs/ARCHITECTURE.md`, `CONTRIBUTING.md`.

## Architecture snapshot

- Next.js App Router, TypeScript, Tailwind, shared UI kit in `src/ui`
- Feature modules in `src/modules/<domain>` (ui, api, services, validation, types, tests)
- Thin `app/` routes that only wire URLs to modules
- PostgreSQL + Prisma, indexes, migrations
- Catalog JSON API at `/api/v1` + Swagger
- Cache: Redis or in-memory LRU
- Search: Postgres FTS/trigram, pluggable Meilisearch/OpenSearch
- Jobs: Postgres queue (emails, webhooks, order events, catalog sync)
- Inventory reservation + concurrency-safe decrement
- Idempotency keys, rate limits, CDN-friendly `/media` images
- Stateless app, structured logs, `/api/health`, `/api/ready`
- Docker Compose for Postgres + Redis
- Payments/email/OAuth/OTP: sandbox by default
- CI: lint, format, typecheck, test, build

## Security snapshot

Argon2id, Zod everywhere, server-side price/stock, IDOR checks, CSRF origin check, CSP/headers, rate limits, hashed API keys, idempotent payments with signature verification, secrets only in env, audit log, security tests.

## UI snapshot

Header: blue bar, Nivaan mark, pincode, search with yellow submit, account/wishlist/cart. Category strip. Grey page, white cards. Price: bold selling price, struck MRP, green % off. Green rating chips. Yellow Add to Cart, orange Buy Now. PDP Buy Box. Dark footer. Mobile bottom nav and sticky CTAs.

---

## Round 0 — Research and design

- [x] Read existing repo and list gaps
- [x] Write `docs/RESEARCH.md` (UX, JSON catalog, Flipkart+Amazon visual blend, fonts, light/dark)
- [x] Write `docs/SYSTEM_DESIGN.md` (modules, JSON schema, v1 API, import pipeline, scale)
- [x] Write `docs/ARCHITECTURE.md` and `CONTRIBUTING.md`
- [x] Write `PLAN.md` covering every owner instruction

---

## Round 1 — Foundation, auth, security, data model

### 1.1 Tooling and TypeScript

- [x] Approach: migrate JS app to TypeScript; add `typecheck`, `test`, `format`, `db:reset`; ESLint + Prettier; GitHub Actions CI.
- Files: `tsconfig.json`, `package.json`, `vitest.config.ts`, `eslint.config.mjs`, `.prettierrc`, `.github/workflows/ci.yml`
- Tests: `pnpm typecheck` and `pnpm lint` pass

### 1.1b Module docs

- [x] Approach: folder map, request flow, contributor steps, README module section.
- Files: `docs/ARCHITECTURE.md`, `CONTRIBUTING.md`, `README.md`
- Tests: docs exist and match the tree

### 1.2 Environment and Docker

- [x] Approach: `.env.example` with all keys; Compose for Postgres + Redis; app still runs with Postgres only.
- Files: `.env.example`, `docker-compose.yml`, `Dockerfile`
- Tests: ready check fails closed without DB

### 1.3 Prisma schema and indexes

- [x] Approach: marketplace model (users, sellers, catalog, variants, inventory, orders, payments, reviews, import jobs, API keys, jobs, audit).
- Files: `prisma/schema.prisma`, migrations
- Tests: migrate on empty DB

### 1.4 Infra: cache, queue, logger, rate limit

- [x] Approach: Redis/memory cache and Postgres queue.
- Files: `src/server/*`
- Tests: memory cache TTL; job enqueue

### 1.5 Auth and account security

- [x] Approach: Argon2id, register, verify email (sandbox mailbox), login lockout, reset, optional TOTP, phone OTP sandbox, Google OAuth if keys else sandbox, secure cookies.
- Files: `src/modules/identity/*`, `app/(auth)/*`, `app/api/auth/*`
- Tests: hash verify, lockout, reset token single-use, unauthorized admin

### 1.6 HTTP security

- [x] Approach: security headers, CSP, CSRF origin check, Zod, request id.
- Files: `middleware.ts`, `src/server/security.ts`
- Tests: mutation without origin rejected in production mode; headers present

### 1.7 Health and observability

- [x] Approach: `/api/health`, `/api/ready`, structured logs.
- Files: `app/api/health`, `app/api/ready`, `src/server/logger.ts`
- Tests: health 200

### 1.8 Design tokens and shell

- [x] Approach: CSS tokens from RESEARCH.md, Inter fonts, header/footer, light/dark toggle.
- Files: `app/globals.css`, `src/ui/*`, `src/modules/catalog/ui/store-header.tsx`
- Tests: app builds

**Round 1 exit:** lint, typecheck, tests, build green. Auth flows work. Schema migrated. Push to GitHub.

---

## Round 2 — Catalog JSON, import pipeline, v1 API, storefront, search

### 2.1 JSON Schema and seed files

- [x] Approach: `data/catalog/schema/catalog.schema.json` and ~3000+ variants across categories in `data/catalog/**`. Generated placeholder images.
- Files: `data/catalog/**`, `scripts/generate-catalog.ts`, `public/media/**`
- Tests: every seed file validates against the schema

### 2.2 Import pipeline

- [x] Approach: validate → map → dedupe → upsert. Sources: files, mock supplier HTTP JSON, JSON upload. Spreadsheet adapter secondary. Seed uses this pipeline.
- Files: `src/modules/import/*`, `app/api/mock-supplier/v1/catalog/route.ts`
- Tests: invalid row reported, valid rows imported, re-import upserts

### 2.3 Catalog API v1 + OpenAPI + API keys

- [x] Approach: JSON list/detail/categories/brands/search/suggest, pagination/filter/sort, Swagger UI, hashed API keys, rate limits.
- Files: `app/api/v1/**`, `app/api/docs`, `src/modules/catalog/*`, `src/modules/search/*`
- Tests: pagination, filter, 401 on bad key, rate limit

### 2.4 Storefront shell and homepage

- [x] Approach: blended header, category strip, hero, deals with countdown, rails, footer, light/dark, mobile bottom nav.
- Files: `src/modules/catalog/ui/*`, `app/page.tsx`
- Tests: homepage renders rails from catalog module

### 2.5 Listing, search, product page

- [x] Approach: facets with counts, sort, autocomplete, PDP gallery/variants/MRP/offers/pincode/Buy Box/FBT/similar/reviews/Q&A.
- Files: `app/search`, `app/p/[slug]`, `app/c/[slug]`
- Tests: search typo, pincode estimate, variant stock

### 2.6 Bulk JSON import/export UI + CSV/XLSX secondary

- Approach: admin/seller upload JSON (primary), download JSON export; CSV/XLSX optional with same report.
- Files: `app/(seller)/seller/import`, `app/(admin)/admin/import`
- Tests: partial failure report

**Round 2 exit:** seeded catalog visible; search and PDP work; v1 API documented. Push to GitHub.

---

## Round 3 — Cart, checkout, payments, orders

### 3.1 Server cart + wishlist + save for later + compare

- [x] Approach: persist cart for logged-in users; guest cart merges on login. Prices always from DB.
- Files: `src/modules/cart/*`, `app/cart`
- Tests: client price ignored

### 3.2 Checkout

- [x] Approach: addresses, delivery promise, payment method, review. Idempotency key. Inventory reservation.
- Files: `src/modules/checkout/*`, `src/modules/inventory/*`, `app/checkout`
- Tests: concurrent reservation, expired reservation release, total mismatch ignored

### 3.3 Payments sandbox

- [x] Approach: UPI/card/netbanking/COD; webhook HMAC; gift card and points.
- Files: `src/modules/payments/*`, `app/api/payments/webhook`
- Tests: duplicate webhook no double order; bad signature rejected

### 3.4 Orders, tracking, invoice, cancel

- [x] Approach: timeline, mock AWB, PDF invoice, cancel before ship, confirmation email to mailbox.
- Files: `src/modules/orders/*`, `app/orders`
- Tests: customer cannot read another user's order

**Round 3 exit:** browse → cart → sandbox pay → order → invoice works with no keys. Push to GitHub.

---

## Round 6 — Next-gen flagship demo (after core commerce)

Each feature must work in demo mode with no paid keys. LLM calls go through `src/modules/ai` with a deterministic mock.

### 6.1 AI shopping assistant

- [x] Chat that searches the catalog, compares products, and adds to cart.
- Files: `src/modules/ai/*`, `app/assistant`, `app/api/ai/chat`

### 6.2 Search upgrades

- [x] Natural-language search, voice search (Web Speech API), visual search by photo upload (mock vision labels → catalog query).
- [x] Command-K palette.

### 6.3 Product intelligence

- [x] AI review summary with pros/cons.
- [x] Smart size/fit advisor.
- [x] Price history chart, price-drop alert, best-time-to-buy hint.
- [x] Frequently bought together and smart bundles.
- [x] Side-by-side compare with AI verdict.
- [x] 360 viewer and AR-style try-on preview.
- [x] Eco score.

### 6.4 Commerce extras

- [x] Personalised home feed and “because you viewed”.
- [x] Live shopping / video commerce page.
- [x] Group buy / share-to-unlock deals.
- [x] Wishlist sharing and gift registry.
- [x] One-tap reorder and subscriptions.
- [x] Real-time order tracking map (mock courier path).
- [x] Delivery-slot picker.
- [x] Instant UPI-style checkout.
- [x] Gamified rewards and streaks.

### 6.5 Seller and admin intelligence

- [x] Seller: generate listing from a photo, pricing suggestion, demand forecast.
- [x] Admin: real-time analytics and live sales map.

### 6.6 Modern finish

- [x] Micro-interactions, skeletons, optimistic cart UI, PWA manifest + offline catalog shell.
- [x] One-click demo logins for customer, seller, admin.
- [x] Guided tour of highlights.
- README feature list with screenshots.

**Round 6 exit:** a client can log in with one click and tour the next-gen features without any API keys.

---

## Round 4 — Sellers, admin, reviews, returns, notifications, loyalty

### 4.1 Seller onboarding and dashboard

- [x] Approach: apply, inventory, orders, payouts view, JSON import.
- Files: `app/(seller)/**`, `src/modules/sellers/*`
- Tests: seller cannot edit another seller's SKU

### 4.2 Admin

- [x] Approach: analytics, moderation, users, sellers, orders, coupons, banners, reviews, audit log, catalog sync.
- Files: `app/(admin)/**`
- Tests: customer blocked from admin APIs

### 4.3 Reviews, Q&A, returns

- [x] Approach: verified purchase reviews with images, helpful votes, Q&A, return/replace/refund.
- Files: `src/modules/reviews/*`, `src/modules/returns/*`
- Tests: review only after delivery

### 4.4 Notifications, Plus, gift cards

- [x] Approach: in-app + mailbox; Plus benefits; gift card redeem sandbox.
- Files: `src/modules/notifications/*`, `src/modules/loyalty/*`
- Tests: points ledger balances

**Round 4 exit:** seller and admin consoles usable; return flow works. Push to GitHub.

---

## Round 5 — Polish, performance, a11y, tests, README

- [x] SEO metadata, sitemap, JSON-LD
- [ ] i18n-ready strings (en-IN default)
- [ ] Image caching headers, pagination everywhere
- [ ] Accessibility pass (focus, labels, contrast)
- [x] Security tests (IDOR, CSRF, checkout tamper, webhook)
- [x] `pnpm audit` clean or documented exceptions
- [x] README: features, stack, setup, env, demo users, API, import, module structure
- [ ] Browser check desktop/mobile, light/dark
- [ ] Load notes in SYSTEM_DESIGN confirmed against indexes
- [x] Lint, format, typecheck, tests, build green
- [ ] Push finished work to GitHub

**Round 5 exit:** production-grade Nivaan runs end to end with no paid keys.

---

## Demo accounts (after seed)

Documented in README. Passwords hashed with Argon2id. Never commit `.env`.

| Role     | Email                | Password    |
| -------- | -------------------- | ----------- |
| Admin    | admin@nivaan.local   | Market#2026 |
| Seller   | seller@nivaan.local  | Market#2026 |
| Customer | shopper@nivaan.local | Market#2026 |
