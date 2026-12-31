import Link from "next/link"
import { listProducts } from "@/src/modules/catalog/services/list-products"
import { listCategories } from "@/src/modules/catalog/services/get-product"
import { ProductCard } from "@/src/modules/catalog/ui/product-card"

export default async function HomePage() {
  const [deals, newest, categories] = await Promise.all([
    listProducts({ page: 1, pageSize: 12, sort: "discount" }),
    listProducts({ page: 1, pageSize: 12, sort: "newest" }),
    listCategories(),
  ])

  return (
    <div className="mx-auto max-w-[1500px] space-y-4 px-3 py-4">
      <section className="rounded-[8px] bg-[var(--nv-blue)] px-6 py-10 text-white">
        <p className="text-sm uppercase tracking-wide text-[var(--nv-yellow)]">Nivaan sale</p>
        <h1 className="mt-2 text-3xl font-bold">Big deals. Clear prices. Fast delivery.</h1>
        <p className="mt-2 max-w-xl text-white/90">
          Compare MRP, discount, ratings, and a named delivery date before you buy.
        </p>
        <Link
          href="/search"
          className="mt-5 inline-flex h-10 items-center rounded-[4px] bg-[var(--nv-cart)] px-5 font-semibold text-[var(--nv-ink)]"
        >
          Shop now
        </Link>
      </section>

      <section className="rounded-[8px] bg-[var(--nv-card)] p-4">
        <h2 className="mb-3 text-lg font-semibold">Shop by category</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/search?category=${cat.slug}`}
              className="rounded-[8px] bg-[var(--nv-page)] px-3 py-4 text-center text-sm font-medium"
            >
              {cat.name}
              <span className="mt-1 block text-xs text-[var(--nv-muted)]">
                {cat._count.products} items
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-[8px] bg-[var(--nv-card)] p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Deals of the day</h2>
          <Link href="/search?sort=discount" className="text-sm text-[var(--nv-blue)]">
            See all
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">
          {deals.data.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="rounded-[8px] bg-[var(--nv-card)] p-4">
        <h2 className="mb-3 text-lg font-semibold">Because you may like</h2>
        <p className="mb-3 text-sm text-[var(--nv-muted)]">
          Personalised demo feed from popular catalog items.
        </p>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">
          {newest.data.slice(0, 6).map((product) => (
            <ProductCard key={`feed-${product.id}`} product={product} />
          ))}
        </div>
      </section>

      <section className="rounded-[8px] bg-[var(--nv-card)] p-4">
        <h2 className="mb-3 text-lg font-semibold">New arrivals</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">
          {newest.data.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  )
}
