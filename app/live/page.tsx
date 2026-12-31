import { listProducts } from "@/src/modules/catalog/services/list-products"
import { ProductCard } from "@/src/modules/catalog/ui/product-card"

export default async function LivePage() {
  const result = await listProducts({ page: 1, pageSize: 8, category: "fashion" })
  return (
    <div className="mx-auto max-w-[1200px] px-3 py-6">
      <h1 className="text-2xl font-semibold">Nivaan Live</h1>
      <p className="mb-4 text-sm text-[var(--nv-muted)]">
        Demo live shopping. Featured drops update from the catalog.
      </p>
      <div className="mb-4 grid h-64 place-items-center rounded-[8px] bg-[var(--nv-footer)] text-white">
        Live session · host picks · tap a product to buy
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {result.data.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  )
}
