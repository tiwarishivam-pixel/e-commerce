import { notFound } from "next/navigation"
import { listProducts } from "@/src/modules/catalog/services/list-products"
import { listCategories } from "@/src/modules/catalog/services/get-product"
import { ProductCard } from "@/src/modules/catalog/ui/product-card"

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const categories = await listCategories()
  const category = categories.find((item) => item.slug === slug)
  if (!category) notFound()
  const result = await listProducts({ category: slug, page: 1, pageSize: 24, sort: "popularity" })
  return (
    <div className="mx-auto max-w-[1500px] px-3 py-4">
      <h1 className="mb-3 text-2xl font-semibold">{category.name}</h1>
      <p className="mb-4 text-sm text-[var(--nv-muted)]">{result.total} products</p>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">
        {result.data.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  )
}
