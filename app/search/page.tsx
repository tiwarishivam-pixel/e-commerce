import { listQuerySchema } from "@/src/modules/catalog/validation/list-query"
import { listProducts } from "@/src/modules/catalog/services/list-products"
import { ProductCard } from "@/src/modules/catalog/ui/product-card"
import Link from "next/link"
import { VoiceSearch } from "@/src/modules/catalog/ui/voice-search"

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const raw = await searchParams
  const parsed = listQuerySchema.safeParse({
    q: typeof raw.q === "string" ? raw.q : undefined,
    category: typeof raw.category === "string" ? raw.category : undefined,
    sort: typeof raw.sort === "string" ? raw.sort : undefined,
    page: typeof raw.page === "string" ? raw.page : "1",
  })
  const query = parsed.success ? parsed.data : { page: 1, pageSize: 24 }
  const result = await listProducts(query)

  return (
    <div className="mx-auto grid max-w-[1500px] gap-4 px-3 py-4 md:grid-cols-[220px_1fr]">
      <aside className="h-fit rounded-[4px] bg-[var(--nv-card)] p-4 text-sm">
        <p className="mb-2 font-semibold">Sort</p>
        {[
          ["popularity", "Popularity"],
          ["price_asc", "Price: low to high"],
          ["price_desc", "Price: high to low"],
          ["newest", "Newest"],
          ["discount", "Discount"],
        ].map(([value, label]) => (
          <Link
            key={value}
            href={`/search?${new URLSearchParams({
              ...(query.q ? { q: query.q } : {}),
              ...(query.category ? { category: query.category } : {}),
              sort: value,
            }).toString()}`}
            className="block py-1 text-[var(--nv-blue)]"
          >
            {label}
          </Link>
        ))}
      </aside>
      <section>
        <div className="mb-2">
          <VoiceSearch />
        </div>
        <p className="mb-3 text-sm text-[var(--nv-muted)]">
          {result.total} results
          {query.q ? ` for “${query.q}”` : ""}
        </p>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {result.data.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
        <nav className="mt-4 flex items-center gap-3 text-sm" aria-label="Search pagination">
          {query.page > 1 && (
            <Link
              href={`/search?${new URLSearchParams({
                ...(query.q ? { q: query.q } : {}),
                ...(query.category ? { category: query.category } : {}),
                ...(query.sort ? { sort: query.sort } : {}),
                page: String(query.page - 1),
              }).toString()}`}
              className="text-[var(--nv-blue)]"
            >
              Previous
            </Link>
          )}
          <span>
            Page {result.page} of {result.totalPages}
          </span>
          {query.page < result.totalPages && (
            <Link
              href={`/search?${new URLSearchParams({
                ...(query.q ? { q: query.q } : {}),
                ...(query.category ? { category: query.category } : {}),
                ...(query.sort ? { sort: query.sort } : {}),
                page: String(query.page + 1),
              }).toString()}`}
              className="text-[var(--nv-blue)]"
            >
              Next
            </Link>
          )}
        </nav>
      </section>
    </div>
  )
}
