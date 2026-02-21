import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import ProductCard from "@/components/store/product-card"
import Link from "next/link"

export default async function CategoryDetailPage({ params }) {
  const { slug } = await params

  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      products: {
        where: { isArchived: false },
        orderBy: { createdAt: "desc" },
        include: { category: { select: { name: true, slug: true } } },
      },
      _count: { select: { products: true } },
    },
  })

  if (!category) notFound()

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        {category.image ? (
          <img
            src={category.image}
            alt={category.name}
            className="w-16 h-16 object-cover rounded-full"
          />
        ) : (
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-2xl">
            🗂️
          </div>
        )}
        <div>
          <h1 className="text-3xl font-bold">{category.name}</h1>
          {category.description && (
            <p className="text-gray-500 mt-1">{category.description}</p>
          )}
          <p className="text-sm text-gray-400 mt-1">
            {category._count.products} products
          </p>
        </div>
      </div>

      {/* Products */}
      {category.products.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p className="text-lg mb-4">No products in this category yet.</p>
          <Link
            href="/products"
            className="bg-slate-900 text-white px-6 py-3 rounded-xl font-semibold"
          >
            Browse All Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {category.products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}