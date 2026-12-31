# Nivaan system design

Nivaan is a multi-seller Indian marketplace. This document describes the runtime shape: modules, data, catalog JSON, APIs, cache, search, jobs, inventory, security, and how the same system runs on a laptop with no paid keys.

JSON is the primary product-data format. Postgres is the system of record. The storefront talks to Nivaan’s own versioned Catalog API.

---

## 1. Goals and constraints

| Goal                   | Approach                                                                                                                 |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Run locally end to end | Postgres required. Redis, Meilisearch, Razorpay, SMTP, Google OAuth optional. In-memory and sandbox fallbacks otherwise. |
| Horizontal scale later | Stateless Next.js processes. Sessions in JWT/DB. Cache and rate limits in Redis when present.                            |
| Catalog owned by us    | Seed JSON in `data/catalog/`. No marketplace scraping.                                                                   |
| Safe checkout          | Server recomputes price and stock. Idempotency keys. Inventory reservation.                                              |
| Operable               | Structured logs, `/api/health`, `/api/ready`, metrics counters, audit log.                                               |

---

## 2. Context

```mermaid
flowchart LR
  Shopper[Shopper browser]
  Seller[Seller console]
  Admin[Admin console]
  Ext[External API consumer]
  App[Nivaan Next.js app]
  PG[(PostgreSQL)]
  Redis[(Redis optional)]
  Supplier[Supplier JSON API]
  Pay[Payment provider sandbox or Razorpay]
  Mail[Email sandbox or SMTP]

  Shopper --> App
  Seller --> App
  Admin --> App
  Ext -->|API key| App
  App --> PG
  App --> Redis
  App --> Supplier
  App --> Pay
  App --> Mail
```

Default supplier is the in-repo mock (`/api/mock-supplier/v1/catalog`) which serves JSON in the same schema as `data/catalog`.

---

## 3. Module map

```mermaid
flowchart TB
  subgraph edge [Edge]
    MW[Middleware: auth gates, headers, request id]
    RL[Rate limit]
  end

  subgraph api [HTTP]
    V1[ /api/v1 Catalog JSON API ]
    StoreAPI[Store mutations: cart, checkout, account]
    AdminAPI[Admin and seller APIs]
    Hooks[Payment webhooks]
  end

  subgraph domain [Domain modules]
    Identity
    Catalog
    Search
    Cart
    Checkout
    Orders
    Payments
    Inventory
    Sellers
    Reviews
    Notifications
    Import[Catalog import pipeline]
  end

  subgraph infra [Infrastructure]
    Prisma
    Cache
    Queue
    Mailer
    SearchProvider
    PaymentProvider
  end

  MW --> RL --> api
  V1 --> Catalog
  V1 --> Search
  StoreAPI --> Cart
  StoreAPI --> Checkout
  Checkout --> Inventory
  Checkout --> Payments
  Checkout --> Orders
  AdminAPI --> Import
  Import --> Catalog
  domain --> infra
```

Each module owns its Zod schemas, repository functions, and authorization rules. Route handlers stay thin: parse → authorize → call module → JSON.

Suggested layout (see `docs/ARCHITECTURE.md` for the full map):

```
src/modules/<domain>/         # ui, api, services, validation, types, tests
src/ui/                       # shared UI kit
src/server/                   # prisma, cache, queue, auth, logger
data/catalog/                 # seed JSON + JSON Schema
app/                          # thin Next.js routes only
```

---

## 4. Runtime topology

### Local default (no Docker required)

```mermaid
flowchart LR
  Next[next dev / next start]
  PG[(Postgres 16)]
  Mem[In-process LRU cache]
  Q[Postgres job table]
  Next --> PG
  Next --> Mem
  Next --> Q
```

### Local full stack (Compose)

```mermaid
flowchart LR
  Next[app :3000]
  PG[(postgres :5432)]
  Redis[(redis :6379)]
  Next --> PG
  Next --> Redis
```

### Scale-out shape

```mermaid
flowchart TB
  CDN[CDN / image cache]
  LB[Load balancer]
  A1[App instance]
  A2[App instance]
  Redis[(Redis)]
  PG[(Postgres primary)]
  Replica[(Read replica optional)]
  Worker[Job worker]

  CDN --> LB --> A1
  LB --> A2
  A1 --> Redis
  A2 --> Redis
  A1 --> PG
  A2 --> PG
  A1 --> Replica
  Worker --> PG
  Worker --> Redis
```

App instances hold no catalog or session files on disk except generated media under `public/media`, which can move to object storage + CDN later. Image URLs are cache-friendly (`/media/products/{slug}-{n}.svg` with long cache headers).

---

## 5. Data model (logical)

Core entities:

- **User** — role `CUSTOMER | SELLER | ADMIN`, Argon2id hash, email/phone verified flags, lockout counters, TOTP secret encrypted at rest.
- **Seller** — store profile, pickup pincode, status, rating.
- **Brand, Category** — nested categories, slugs.
- **Product** — seller, brand, category, title, description, specs JSON, status (`DRAFT | PENDING | LIVE | REJECTED | ARCHIVED`).
- **ProductVariant** — SKU, size, colour, MRP paise, price paise, stock, images.
- **InventoryReservation** — variant, qty, order/checkout id, expiry.
- **Cart / CartItem / SavedItem**
- **Address, PincodeServiceability**
- **Order, OrderItem, OrderEvent, Payment, Refund, ReturnRequest**
- **Coupon, Banner, Deal**
- **Review, ReviewVote, Question, Answer**
- **Wishlist, Compare, RecentlyViewed**
- **Membership, PointsLedger, GiftCard**
- **Notification, EmailOutbox**
- **ApiKey** — hashed key, scopes, owner.
- **ImportJob, ImportRowError**
- **AuditLog**
- **Job** — queue rows with `runAt`, `attempts`, `lockedAt`.

Money is integer **paise**. Display layer formats INR.

### Important indexes

- `Product(slug)` unique, `Product(status, categoryId)`, `Product(brandId)`, `Product(sellerId)`
- `ProductVariant(sku)` unique, `ProductVariant(productId)`
- GIN on `Product.searchVector`, GIN trigram on `Product.title`
- `Order(userId, createdAt desc)`, `Order(status)`
- `Review(productId, createdAt desc)`
- `Job(status, runAt)`
- `ApiKey(keyHash)` unique
- `InventoryReservation(variantId, expiresAt)`

Migrations live in `prisma/migrations`. `pnpm db:reset` = drop + migrate + import seed JSON.

---

## 6. Catalog JSON (canonical)

### Files

```
data/catalog/
  schema/catalog.schema.json
  brands.json
  categories.json
  sellers.json
  products/mobiles.json
  products/electronics.json
  products/fashion.json
  ...
  reviews.json
```

Each products file is a JSON object:

```json
{
  "schemaVersion": 1,
  "source": "nivaan-seed",
  "products": []
}
```

### Product object (summary)

Required: `externalId`, `sku` or `variants[].sku`, `title`, `brand`, `categorySlug`, `sellerSlug`, `mrpPaise`, `pricePaise`, `stock`, `images[]`.

Optional: `description`, `specs`, `variants[]` (`sku`, `size`, `color`, `mrpPaise`, `pricePaise`, `stock`), `hsn`, `returnDays`, `codEligible`.

Dedupe key: `(source, externalId)` and unique `sku`. Re-import upserts.

JSON Schema is the contract for seed files, mock supplier payloads, JSON bulk upload, and supplier mapping output. Excel/CSV rows are converted into this same object before validation.

---

## 7. Import pipeline

```mermaid
flowchart TD
  Seed[data/catalog JSON files]
  Mock[Mock supplier HTTP JSON]
  Real[External supplier HTTP JSON]
  JsonUp[JSON upload]
  Sheet[CSV / XLSX secondary]
  Map[Map to canonical JSON]
  Val[JSON Schema + Zod validate]
  Dedup[Dedupe by externalId and SKU]
  Upsert[Upsert brands, categories, products, variants]
  Report[ImportJob + row errors]
  Index[Refresh search vector + cache bust]

  Seed --> Val
  Mock --> Map --> Val
  Real --> Map
  JsonUp --> Val
  Sheet --> Map
  Val --> Dedup --> Upsert --> Index
  Val --> Report
  Upsert --> Report
```

Rules:

- Invalid rows do not abort the batch. They land in the validation report. Valid rows commit.
- A row that fails after validation (DB conflict) is recorded and skipped.
- Sync jobs are scheduled (`CATALOG_SYNC_CRON`, default every 6 hours) and can be run from admin.
- Seed uses `FileCatalogSource` reading `data/catalog`. It does not insert with ad-hoc SQL.

Importer interface:

```ts
interface CatalogSource {
  id: string
  pull(cursor?: string): Promise<{ items: unknown[]; nextCursor?: string }>
}
```

Implementations: `FileCatalogSource`, `HttpJsonSupplierSource`, `JsonUploadSource`, `SpreadsheetSource` (secondary).

---

## 8. Versioned Catalog API

Base: `/api/v1`. JSON only. UTF-8. Errors:

```json
{ "error": { "code": "RATE_LIMITED", "message": "Too many requests", "requestId": "..." } }
```

### Public read (API key optional for storefront same-origin; required for external)

| Method | Path                     | Notes                                                                                                           |
| ------ | ------------------------ | --------------------------------------------------------------------------------------------------------------- |
| GET    | `/api/v1/products`       | `page`, `pageSize` (max 48), `category`, `brand`, `seller`, `minPrice`, `maxPrice`, `rating`, `inStock`, `sort` |
| GET    | `/api/v1/products/:slug` | Product + variants + seller + rating summary                                                                    |
| GET    | `/api/v1/categories`     | Tree                                                                                                            |
| GET    | `/api/v1/brands`         | List, optional `q`                                                                                              |
| GET    | `/api/v1/search`         | `q`, same filters as products                                                                                   |
| GET    | `/api/v1/search/suggest` | Autocomplete                                                                                                    |
| GET    | `/api/v1/openapi.json`   | OpenAPI 3.1                                                                                                     |
| GET    | `/api/docs`              | Swagger UI                                                                                                      |

Pagination envelope:

```json
{
  "data": [],
  "page": 1,
  "pageSize": 24,
  "total": 3120,
  "totalPages": 130
}
```

Sort values: `relevance`, `popularity`, `price_asc`, `price_desc`, `newest`, `rating`, `discount`.

### Auth for external consumers

- Header `Authorization: Bearer nvn_live_...` or `X-Api-Key`.
- Keys stored as SHA-256 hashes. Prefix shown once at creation.
- Scopes: `catalog:read` (default). Write scopes are first-party session only.
- Rate limit: 60 req/min per key by default; 120 req/min per IP for anonymous same-origin storefront reads.
- Storefront server components may call catalog modules directly **or** the v1 API. Direct module calls avoid a self-HTTP hop; the JSON contract stays the same. Browser and external clients use `/api/v1`.

OpenAPI is generated from the same Zod schemas the routes use.

---

## 9. Search

```mermaid
flowchart LR
  Q[Query] --> SP[SearchProvider]
  SP --> PG[Postgres FTS + trigram]
  SP -.-> MS[Meilisearch if MEILI_URL]
  SP -.-> OS[OpenSearch if OPENSEARCH_URL]
```

Default ranking: `ts_rank` + trigram similarity + popularity. Typo tolerance via `similarity(title, q) > 0.2` fallback when FTS returns few hits. Facet counts computed from the filtered set.

---

## 10. Cache

`Cache` interface: `get`, `set`, `del`, `incr` (rate limit).

- If `REDIS_URL` is set → Redis.
- Else → in-process LRU with TTL (single-instance local).

Cached keys: category tree, homepage rails, product JSON by slug, search suggest. TTL 30–120s. Bust on import and admin catalog writes.

---

## 11. Jobs and notifications

Postgres table `Job` is the default queue. A worker loop (`pnpm worker` or in-process interval in dev) claims rows with `FOR UPDATE SKIP LOCKED`.

Job types: `email.send`, `order.event`, `payment.webhook`, `catalog.sync`, `inventory.release_expired`, `notification.fanout`.

Email: if `SMTP_URL` is unset, messages are written to `EmailOutbox` and visible at `/dev/mailbox` in non-production.

---

## 12. Inventory and checkout

```mermaid
sequenceDiagram
  participant C as Checkout
  participant I as Inventory
  participant P as Payments
  participant O as Orders

  C->>C: Recompute prices from DB
  C->>I: Reserve stock (UPDATE stock WHERE stock >= qty)
  alt insufficient
    I-->>C: Conflict
  else reserved
    C->>P: Create sandbox/provider payment
    P-->>C: success / fail
    C->>O: Create order idempotently
    C->>I: Convert reservation to decrement commit
  end
```

- Client totals are ignored.
- `Idempotency-Key` on `POST /api/checkout/place`.
- Reservation TTL 15 minutes; expired reservations release stock.
- Concurrent buyers: conditional update, not read-then-write.

---

## 13. Payments

`PaymentProvider`: `createIntent`, `verifyWebhook`, `refund`.

- Default `sandbox`: UPI/card/netbanking succeed with test VPAs/cards; COD skips capture.
- Razorpay/Stripe adapters activate only when keys exist.
- Webhook signature required. Event id unique → idempotent.

---

## 14. Security

- Argon2id passwords. JWT session cookies: `HttpOnly`, `Secure` in prod, `SameSite=Lax`.
- Email verification, reset tokens hashed, OTP sandbox for phone.
- Optional TOTP 2FA. Account lockout after repeated failures.
- Zod on every write. Authorization in the module, not only middleware.
- CSRF: Origin/Referer check on cookie-authenticated mutations.
- Headers: CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, frame deny.
- Rate limits on login, register, OTP, search, checkout, API keys.
- Audit log for admin/seller privileged actions.
- Secrets only in env. `.env` is gitignored. `.env.example` lists names.

---

## 15. Observability

- `requestId` on every request (header `x-request-id`).
- JSON logs: level, requestId, route, userId, durationMs.
- `GET /api/health` — process up.
- `GET /api/ready` — Postgres `SELECT 1`, cache ping.
- `GET /api/metrics` — Prometheus-style counters (requests, checkout failures, import rows) in-process; scrape locally.

---

## 16. Performance

- Product images: generated static files, `Cache-Control: public, max-age=31536000, immutable`.
- Listing queries paginated; no unbounded `findMany`.
- Homepage rails cached.
- `next/image` for raster; SVG served as static.
- DB pool via Prisma adapter.
- Load notes: catalog reads are the hot path; keep them indexed and cached. Checkout is correctness-bound, not throughput-bound, at this stage.
- Confirmed against `prisma/schema.prisma`: product status/category, brand, seller, popularity, order user/createdAt, order status, review product/createdAt, job status/runAt, and reservation variant/expiry indexes are present.

---

## 17. Local commands

```bash
pnpm install
cp .env.example .env   # set DATABASE_URL
pnpm db:reset          # migrate + import data/catalog JSON
pnpm dev
# optional
docker compose up -d   # postgres + redis
```

Demo logins are listed in the README after seed.

---

## 18. Out of scope until keys exist

Live Razorpay/Stripe, real SMS OTP, real Google OAuth, Meilisearch cluster, multi-region Postgres. Each sits behind an interface with a working local default.
