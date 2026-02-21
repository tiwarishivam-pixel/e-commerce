import { prisma } from "@/lib/prisma"
import Link from "next/link"
import ProductCard from "@/components/store/product-card"

async function getFeaturedProducts() {
  return prisma.product.findMany({
    where: { isFeatured: true, isArchived: false },
    take: 8,
    include: { category: { select: { name: true } } },
  })
}

async function getCategories() {
  return prisma.category.findMany({
    take: 6,
    include: { _count: { select: { products: true } } },
  })
}

export default async function HomePage() {
  const [featuredProducts, categories] = await Promise.all([
    getFeaturedProducts(),
    getCategories(),
  ])

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {/* Hero */}
      <div className="bg-slate-900 text-white rounded-2xl p-12 mb-12 text-center">
        <h1 className="text-4xl font-bold mb-4">Welcome to MyStore</h1>
        <p className="text-slate-300 mb-6">Discover amazing products at great prices</p>
        <Link
          href="/products"
          className="bg-white text-slate-900 px-6 py-3 rounded-full font-semibold hover:bg-slate-100 transition"
        >
          Shop Now
        </Link>
      </div>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Shop by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className="border rounded-xl p-4 text-center hover:border-slate-900 hover:shadow transition"
              >
                {cat.image && (
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-12 h-12 object-cover rounded-full mx-auto mb-2"
                  />
                )}
                <p className="text-sm font-medium">{cat.name}</p>
                <p className="text-xs text-gray-500">{cat._count.products} items</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Featured Products</h2>
            <Link href="/products" className="text-sm text-slate-600 hover:underline">
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Empty state */}
      {featuredProducts.length === 0 && categories.length === 0 && (
        <div className="text-center py-20 text-gray-500">
          <p className="text-lg">No products yet. Add some from the admin panel!</p>
          <Link href="/admin" className="text-slate-900 underline mt-2 inline-block">
            Go to Admin →
          </Link>
        </div>
      )}
    </div>
  )
}
