import { listProducts } from "@/src/modules/catalog/services/list-products"
import { ProductCard } from "@/src/modules/catalog/ui/product-card"

export default async function SubscriptionsPage() {
  const grocery = await listProducts({ category: "grocery", page: 1, pageSize: 8 })
  return (
    <div className="mx-auto max-w-[1200px] px-3 py-6">
      <h1 className="text-2xl font-semibold">Subscribe and save</h1>
      <p className="mt-2 text-sm text-[var(--nv-muted)]">
        Demo subscriptions for grocery staples. Add an item to cart and choose a monthly slot at
        checkout.
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {grocery.data.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  )
}
