# Nivaan — Research: Amazon India × Flipkart shopping patterns

This document records how Amazon.in and Flipkart design shopping, then states the merged direction for **Nivaan**, an original Indian marketplace. Nivaan borrows proven UX patterns. It does not copy logos, wordmarks, trademarks, colour identities, or assets from either platform.

Sources studied: live Flipkart homepage copy, Amazon.in help flows (checkout, payments, COD, returns), Flipkart design writing (homepage refresh, unified nav, tag filters), Amazon UI teardowns (Buy Box, delivery date, autocomplete, facets), India e-commerce UX comparisons, and pincode/SLA delivery writing. Amazon.in refused automated fetch; Amazon patterns below come from public help pages and published UX analysis.

---

## 1. Current repo vs the target

The existing app is a half-built Next.js shop called MyStore:

| Area       | What exists                                                                                        | Gap                                                                                   |
| ---------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Auth       | Email/password, bcrypt, JWT sessions, CUSTOMER/ADMIN                                               | No Argon2id, verification, reset, OAuth, OTP, 2FA, lockout, rate limits               |
| Catalog    | Product, category, price, stock, images[], metadata JSON                                           | No brands, variants, MRP, sellers, specs schema, ratings                              |
| Storefront | Homepage hero, category grid, featured products, listing + category filter, product detail         | No search bar in header, autocomplete, facets, deals, pincode, reviews, Q&A           |
| Cart       | Zustand persist, qty stepper                                                                       | Client-trusted prices, no save-for-later, no MRP breakdown                            |
| Checkout   | Address form, coupon apply, place order                                                            | Client total trusted, no payment, no address book, no delivery slot                   |
| Orders     | List, detail, status stepper, estimated delivery                                                   | No tracking events, cancel, return, invoice                                           |
| Admin      | Dashboard stats, CRUD for categories/products/discounts/orders                                     | No users, sellers, moderation, audit log, banners                                     |
| Security   | Middleware role check on some pages                                                                | Public discount dump, IDOR risk on product APIs, no Zod, no CSP, no CSRF on mutations |
| Data       | Postgres + Prisma, seed only creates admin                                                         | No catalog, no `.env.example`                                                         |
| Bugs       | Product detail uses `params.slug` without awaiting (Next 16); GET `/api/orders/[id]` is admin-only | Store pages and APIs disagree                                                         |

The rebuild keeps Next.js, Prisma, Postgres, Zustand, and Tailwind/shadcn, and replaces the thin domain model with a marketplace.

---

## 2. Mindset both platforms share

Indian marketplace shopping is comparison-first, trust-sensitive, and mobile-heavy.

1. **Remove unknowns before the shopper asks.** Price, MRP, discount, delivery date, stock, seller, returns, payment options.
2. **Search is the primary navigation.** The header search bar is the largest control on the page.
3. **A named delivery date beats a range.** “Delivery by Saturday, 3 Jan” is actionable. Pincode is collected early and reused.
4. **Price grammar is fixed.** Selling price large, MRP struck through, discount percent in green. EMI and bank offers sit next to price.
5. **Two ranked CTAs.** Add to Cart for browsing; Buy Now for a decided single item. Never equal visual weight.
6. **Social proof is a decision input.** Stars, count, histogram, photo reviews, verified buyer, Q&A.
7. **Urgency is honest.** Deal countdowns tied to a real end time. Fake scarcity is avoided.
8. **COD and UPI are first-class.** Payment choice is part of conversion in India, not a footnote.
9. **Post-purchase is part of the product.** Tracking timeline, cancel, return/replace, invoice.
10. **Membership is a loyalty loop.** Faster delivery, extra points, early deal access — shown as benefits, never pre-ticked as a paid trap in checkout.

Nivaan copies the trust and clarity patterns. It skips ad-stuffed search, pre-selected subscriptions, and add-to-cart interstitials that reopen a closed decision.

---

## 3. Homepage

### Amazon.in patterns

- Dark utility header: logo, delivery location, large search, account, orders, cart.
- Search supports typed query, suggestions, and category scope.
- Service/category tiles, then hero, then personalised and deal carousels.
- Deal rails with countdown, “Deal of the Day”, lightning-style limited windows.
- Recently viewed and “inspired by your browsing” rows.
- Dense but scannable; skeletons hold layout while rows load.

### Flipkart patterns

- Solid colour header, search, category strip directly under search.
- White cards on a cool tinted ground so each product reads as a shelf item.
- Sale furniture (countdowns, bank-offer strips, % badges) sits on the same grid as a normal day.
- Personalised feed, category shortcuts, brand spotlights.
- Mobile: bottom navigation (home, categories, account, cart) with cart near the thumb.

### Nivaan homepage structure

1. Sticky header: Nivaan mark, pincode chip (“Deliver to 560001”), search with autocomplete, account, wishlist, cart.
2. Horizontal category strip (Mobiles, Electronics, Fashion, Home, Appliances, Beauty, Grocery, Books, Toys, Sports, …).
3. Hero carousel of original campaign art (generated, not scraped).
4. Deal of the Day rail with countdown.
5. Lightning deals rail with remaining stock bar.
6. Shop by category tiles.
7. Bank/UPI offer strip (sandbox offers).
8. Bestsellers, new arrivals, recommended for you (recently viewed + category affinity).
9. Membership (Nivaan Plus) benefit band — informational, not a checkout trap.
10. Footer: help, sell on Nivaan, policies, payments accepted.

Mobile-first: header compresses to logo + search + cart; bottom nav appears under 768px.

---

## 4. Search, listing, filters

### What works

- Autocomplete after a few characters: query completions, category shortcuts, brand shortcuts.
- Typo tolerance (“wireles hedphones” still finds headphones).
- Result count at the top (“1–24 of 312 results”).
- Left rail (desktop) / bottom sheet (mobile): category, brand, price, rating, discount, availability, size/colour where relevant.
- Facet counts (“boAt (48)”) — stronger than a bare checkbox list.
- Sort: relevance, popularity, price low/high, newest, rating, discount.
- Product cards: image, title, rating, selling price, MRP, % off, delivery hint, Plus badge, Add to Cart.
- Recently searched and recently viewed.

### Nivaan search

- Default engine: Postgres `tsvector` + `pg_trgm` similarity.
- Pluggable `SearchProvider` so Meilisearch/OpenSearch can replace it later without changing UI.
- Suggestions endpoint returns products, categories, brands.
- Filters encoded in the URL so results are shareable and cacheable.

---

## 5. Product page

Merged layout (desktop three-zone, mobile stacked with sticky CTA bar):

**Gallery:** main image, thumbnails, zoom on hover, generated/placeholder media only.

**Identity:** brand link, title, rating stars + count, “X bought in the last week” when true from seed/order data.

**Price block:** selling price, MRP, % off, inclusive of taxes note, EMI from ₹N/month, available offers (bank, UPI, coupon) with T&C.

**Variants:** colour swatches and size chips. Unavailable variants greyed and labelled. Price shown on the variant before click when it differs.

**Pincode:** input + Check. Result: serviceable or not, named delivery date, COD yes/no, shipping fee. Pincode persists in cookie/local storage and header chip.

**Buy Box:** stock (“In stock” / “Only 3 left” only when stock ≤ 5), quantity, Add to Cart, Buy Now, wishlist, compare. Ships from / Sold by with seller rating.

**Trust:** 7-day replacement or return window by category, Plus free delivery threshold, secure payment icons.

**Below fold:** highlights, specifications table, description, frequently bought together (complements with combined total, boxes unticked by default), similar items, ratings histogram, reviews with photos and helpful votes, Q&A.

Flipkart’s sticky mobile CTA pair is adopted. Amazon’s Buy Box information order is adopted: cost → arrival → availability → seller → returns.

---

## 6. Cart, checkout, payments

### Cart

- Line items with image, variant, seller, MRP vs price, qty, delivery date for saved pincode.
- Save for later, move to wishlist, remove.
- Coupon field, price breakdown: MRP total, discount on MRP, coupon, shipping, Plus benefit, payable.
- Out-of-stock and price-change banners after server revalidation.
- Ratings on cart lines help last-moment comparison (Flipkart finding).

### Checkout steps

1. Sign in (email, phone OTP sandbox, or OAuth sandbox).
2. Address book: saved addresses, add/edit, pincode serviceability.
3. Delivery: standard / Plus faster slot where eligible; named date restated.
4. Payment: UPI, cards, netbanking, COD (pincode + order-value gated), gift card, Plus wallet points. All sandbox by default.
5. Review and Place order. Server recomputes every rupee.

Guest pincode check is allowed; checkout requires an account.

### Payments

- Provider interface with `sandbox` default (always works, no keys).
- Razorpay/Stripe adapters documented in `.env.example`, unused until keys exist.
- Webhooks verified by HMAC; processing is idempotent on provider event id.
- COD creates order as `CONFIRMED` with payment `PENDING_COLLECTION`.

---

## 7. Orders, returns, account

- Order list with status chips and item thumbnails.
- Detail: tracking timeline (placed → packed → shipped → out for delivery → delivered), courier + AWB mock, invoice PDF, cancel before ship, return/replace after delivery within window.
- Return flow: reason, optional photos, pickup address, refund destination (original method or Nivaan credits).
- Account: profile, addresses, wishlist, reviews, Q&A, Plus, points, gift cards, notifications, security (password, 2FA, sessions).

---

## 8. Sellers and admin

Marketplace, not a single-store shop.

**Seller:** onboarding (business name, GSTIN optional in sandbox, pickup pincode), dashboard (orders, inventory, payouts view), listing CRUD with variants, stock, media URLs.

**Admin:** GMV/orders/users/sellers stats, catalog moderation, user/seller status, order oversight, coupons, banners, review moderation, audit log of privileged actions.

---

## 9. Visual system: Flipkart × Amazon blend

Nivaan keeps its own name and logo. It does not use Amazon or Flipkart logos, wordmarks, smile/bag marks, “Prime”, “Assured”, or copied photography. The **look and feel** is a close blend of the two current Indian marketplace systems, because that is what shoppers already know how to scan.

Sources: measured Flipkart web tokens (Oct 2026: blue header, Inter, green rating chips, `#F1F3F6` page), Amazon.in / Amazon web tokens (navy utility chrome, yellow Add to Cart, orange Buy Now, dense grids, Buy Box), and published PDP/cart/checkout teardowns.

### 9.1 What each platform contributes

| Surface      | Take from Flipkart                                           | Take from Amazon                                           | Nivaan blend                                                                                 |
| ------------ | ------------------------------------------------------------ | ---------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Header       | Solid marketplace blue, white type, yellow spark on the mark | Wide search as the hero control; location + account + cart | Blue header (`#2874F0`), Nivaan wordmark, pincode chip, full-width search with yellow submit |
| Category nav | Inline category strip under search                           | Secondary dense link row                                   | Horizontal scroll strip, 14px labels, blue underline on active                               |
| Page ground  | Cool grey `#F1F3F6`, white cards                             | White canvas, hairline borders                             | Grey page, white cards, 8–12px gutters                                                       |
| Deal cards   | Countdown cells, % badges, sale furniture on the same grid   | Deal rail + “Deal of the Day”                              | Horizontal deal rail, timer, claimed-bar, MRP/price/%                                        |
| Price        | Selling price bold, MRP struck, **% off in green**           | Large bold price, deal red for limited-time                | Flipkart price grammar (green savings) + Amazon size/weight                                  |
| Ratings      | Green chip `4.3 ★`                                           | Gold stars + count link                                    | Green chip on cards; stars + histogram on PDP                                                |
| CTAs         | Paired Add to Cart / Buy Now, sticky on mobile               | Yellow Add to Cart, orange Buy Now, dark text              | Yellow `#FFD814` Add to Cart, orange `#FB641B` Buy Now                                       |
| Product page | Offers list, pincode, seller, sticky mobile CTA              | Gallery left, Buy Box right, FBT, histogram                | Three-zone desktop PDP; stacked mobile with sticky CTA bar                                   |
| Cart         | Clear price breakdown, ratings on lines                      | Persistent summary rail                                    | Two-column cart, save for later, MRP vs payable                                              |
| Checkout     | Express, pincode promise restated                            | Stepper: address → delivery → payment → review             | Numbered steps, same promise restated, no new fees at the end                                |
| Footer       | Dark `#172337` link directory                                | Multi-column help/sell/account                             | Dark footer, four columns, payment marks as text                                             |
| Mobile       | Bottom nav, thumb cart                                       | Search on its own row, 2-up grid, sticky PDP actions       | Bottom nav + sticky PDP/cart bars                                                            |

### 9.2 Colour tokens

Light theme (default):

| Token             | Hex       | Role                                        |
| ----------------- | --------- | ------------------------------------------- |
| `--nv-blue`       | `#2874F0` | Header, links, focus, active tab            |
| `--nv-blue-dark`  | `#1C5FD4` | Header hover / pressed                      |
| `--nv-yellow`     | `#FFE14A` | Logo spark, search submit, small highlights |
| `--nv-cart`       | `#FFD814` | Add to Cart fill                            |
| `--nv-cart-hover` | `#F7CA00` | Add to Cart hover                           |
| `--nv-buy`        | `#FB641B` | Buy Now / Place order                       |
| `--nv-buy-hover`  | `#E85A16` | Buy Now hover                               |
| `--nv-green`      | `#388E3C` | Rating chip, discount %                     |
| `--nv-offer`      | `#26A541` | Offer lines                                 |
| `--nv-deal`       | `#C45500` | Limited-deal label                          |
| `--nv-ink`        | `#212121` | Primary text and prices                     |
| `--nv-muted`      | `#878787` | MRP, meta                                   |
| `--nv-page`       | `#F1F3F6` | Page background                             |
| `--nv-card`       | `#FFFFFF` | Cards, header search field                  |
| `--nv-line`       | `#E0E0E0` | Borders                                     |
| `--nv-footer`     | `#172337` | Footer                                      |
| `--nv-star`       | `#FBBC05` | Star fill on PDP                            |
| `--nv-plus`       | `#7B2FF7` | Nivaan Plus badge only                      |

Dark theme: page `#0F1419`, card `#1A1F27`, ink `#F1F3F6`, muted `#A8B0BA`, line `#2C3440`, header stays blue (`#1F5FCB`) so the brand frame remains recognisable, CTAs keep yellow/orange with dark text, rating chip stays green.

CTA text is always near-black (`#212121`) on yellow/orange. White text on those fills fails contrast.

### 9.3 Typography

Amazon Ember and Flipkart’s older brand cuts are proprietary. Nivaan uses freely licensed Google fonts:

| Use                         | Font                        | Why                                                                                                                                                                      |
| --------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| UI, titles, buttons, prices | **Inter** (400/500/600/700) | Flipkart already ships Inter. It is the closest free match to Amazon Ember’s compact e-commerce UI: high x-height, readable at 12–14px, good tabular figures for prices. |
| Fallback                    | Roboto, system-ui           | Flipkart’s measured fallback; Android-native.                                                                                                                            |
| Hindi-ready strings         | **Noto Sans Devanagari**    | Same size as Latin, OFL licensed.                                                                                                                                        |
| Wordmark                    | Inter 700, tracking tight   | No decorative display face. Marketplace chrome should feel utilitarian.                                                                                                  |

Type scale: 12 meta, 14 body, 16 card title / section, 20 PDP title, 28 PDP price. Prices always weight 700. Product titles clamp to two lines.

### 9.4 Spacing, density, shape

- Base spacing 4 / 8 / 12 / 16 / 24 / 40.
- Content max width **1500px** (Amazon-like dense grids), page padding 8px mobile / 16px desktop.
- Listing cards: 2–4px radius, 8px padding, 2-up mobile, 4–6-up desktop.
- Home rails: 8–16px radius cards.
- Buttons: 4px radius on listing, 2–4px on Flipkart-like forms; height 40px desktop, 44–48px mobile.
- Search field: 36–40px height, white on blue header, yellow submit square.
- Density over whitespace: more products above the fold, not boutique spacing.

### 9.5 Component recipes

**Header:** 56px blue bar. Left: Nivaan mark (blue field already; yellow spark + wordmark). Centre: search with category scope optional. Right: Become a seller, Account, Wishlist, Cart with yellow count badge. Second row on desktop: category links.

**Product card:** image, 2-line title, green rating chip + count, `₹price` bold, `₹MRP` struck muted, `% off` green, delivery line, optional Add to Cart.

**PDP:** left gallery; centre title, rating, price block, offers, variants, specs; right Buy Box (price, pincode, stock, Add to Cart, Buy Now, seller, returns). Mobile: gallery → info → sticky bottom Add to Cart + Buy Now.

**Cart:** line items left, price details right (MRP, discount, coupon, delivery, total). Yellow “Place order” / proceed.

**Checkout:** horizontal stepper. Sticky summary on desktop.

**Footer:** `#172337`, white/grey links, four columns, bottom legal row.

**Mobile:** header compresses; search full width under the blue bar; bottom nav Home / Categories / Account / Cart; PDP and cart use sticky action bars.

### 9.6 Logo

Original mark: a rounded square with a stylised **N** and a small yellow spark. Wordmark “Nivaan”. No smile arrow, no shopping bag, no copied lettering.

### 9.7 Motion and a11y

Skeletons match final layout. Cart confirmation is a drawer/toast, not a full interstitial. Focus rings use `--nv-blue`. Tap targets ≥ 44px on mobile. Contrast: dark text on yellow/orange; white text on blue header.

---

## 10. Catalog strategy (owner addition)

Nivaan ships **its own product database**. The storefront never calls Amazon, Flipkart, or any third-party product API, and never scrapes marketplace pages or images.

Catalog access is **API-first** and **JSON-first**:

- Postgres is the system of record.
- The storefront, seller tools, and admin tools read catalog data through Nivaan’s own versioned REST API (`/api/v1/products`, `/api/v1/categories`, `/api/v1/brands`, `/api/v1/search`) with pagination, filtering, and sorting. Requests and responses are JSON.
- External consumers use the same JSON API with API keys and rate limits.
- OpenAPI/Swagger documents every public catalog route.

**JSON is the primary product-data format.** The seed catalog lives in the repo as JSON files (`data/catalog/*.json`) validated against a documented JSON Schema (`data/catalog/schema/catalog.schema.json`).

Ingestion uses one pipeline, not a special seed path:

1. **Seed files** — `pnpm db:reset` reads `data/catalog/*.json` and loads them through the importer (validate → map → dedupe → upsert).
2. **Supplier connector** — pluggable HTTP JSON source. Default is a **mock supplier API** that serves the same JSON shape, so sync works with no keys.
3. **JSON bulk import/export** — sellers and admins upload and download catalog JSON (primary bulk path), with a validation report and partial-success handling.
4. **Excel/CSV** — secondary convenience for sellers only (template download, same validation report). Converted to the JSON canonical model before import.

Catalog size and content:

- Reproducible seed/reset from committed JSON.
- Target: **~3,000+ sellable variants** across mobiles, electronics, fashion, home, appliances, books, beauty, grocery, toys, sports, and more.
- Each product: brand, seller, category, specs, MRP and selling price in INR, stock, rating aggregates.
- Variants: size and/or colour where the category needs them.
- Reviews: seeded ratings and review text; a subset with generated review photos.
- Images: generated SVGs/PNGs under `public/media/` (category-coloured plates with brand + short name), deterministic from slug. No Amazon/Flipkart images.
- Demo accounts: admin, seller, customer, Plus member — passwords documented in README, hashed with Argon2id.

A real supplier URL and key can be set later in env; until then the mock supplier serves JSON in the same schema as `data/catalog`.

---

## 11. Scale and system design (owner addition)

The product must run on a laptop with Postgres only, and still be shaped like a large marketplace:

- Domain modules: identity, catalog, search, cart, checkout, orders, payments, inventory, sellers, reviews, notifications, admin.
- Postgres as system of record, with indexes and migrations.
- Cache: Redis when `REDIS_URL` is set; in-process LRU otherwise.
- Jobs: Postgres-backed queue by default (emails, webhooks, order events); Redis optional.
- Inventory: reservation rows + `UPDATE … WHERE stock >= qty` in a transaction.
- Idempotency keys on checkout and payment webhooks.
- Stateless Next.js app, health/ready endpoints, structured logs.
- Docker Compose for Postgres + Redis + app.

Full diagrams and contracts live in `docs/SYSTEM_DESIGN.md`.

---

## 12. Security bar

- OWASP Top 10: injection (Prisma + Zod), broken auth (Argon2id, lockout, secure cookies), sensitive data (secrets in env), XXE N/A, broken access control (server checks, no IDOR), misconfig (headers/CSP), XSS (React escaping + sanitise rich text), insecure deserialization N/A, vulnerable components (`pnpm audit`), insufficient logging (audit log).
- CSRF: same-site cookies + origin check on cookie-authenticated mutations.
- Checkout never trusts client price, stock, or totals.
- Discount listing is admin-only (current public GET is a coupon leak).

---

## 13. What Nivaan will not copy

- Amazon or Flipkart names, logos, smile/bag marks, “Prime”, “Plus” as Flipkart Plus branding, “Assured”, “Big Billion Days”.
- Their product photography or review text.
- Dark patterns: pre-ticked paid membership, fake “only 1 left” when stock is high, sponsored results disguised as organic.

Nivaan Plus is an original membership with clearly priced sandbox billing.
