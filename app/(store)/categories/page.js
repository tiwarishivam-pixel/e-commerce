import { prisma } from "@/lib/prisma"
import Link from "next/link"

export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  })

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-2">All Categories</h1>
      <p className="text-gray-500 mb-8">Browse products by category</p>

      {categories.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p>No categories yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="border rounded-xl p-6 hover:shadow-md hover:border-slate-900 transition group"
            >
              {cat.image && (
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-16 h-16 object-cover rounded-full mb-4"
                />
              )}
              {!cat.image && (
                <div className="w-16 h-16 bg-slate-100 rounded-full mb-4 flex items-center justify-center text-2xl">
                  🗂️
                </div>
              )}
              <h2 className="font-bold text-lg group-hover:text-slate-900">
                {cat.name}
              </h2>
              {cat.description && (
                <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                  {cat.description}
                </p>
              )}
              <p className="text-sm text-gray-400 mt-2">
                {cat._count.products} products
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}