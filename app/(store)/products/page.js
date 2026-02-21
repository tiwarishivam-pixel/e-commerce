import { prisma } from "@/lib/prisma"
import ProductCard from "@/components/store/product-card"
import ProductsFilter from "./products-filter"
import SortSelect from "./sort-select"
import Link from "next/link"

export default async function ProductsPage({ searchParams }) {
  const params = await searchParams

  const category = params?.category || ""
  const search = params?.search || ""
  const sort = params?.sort || "createdAt_desc"
  const page = parseInt(params?.page || "1")
  const limit = 12

  const where = {
    isArchived: false,
    ...(category && { category: { slug: category } }),
    ...(search && {
      OR: [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ],
    }),
  }

  const [sortField, sortOrder] = sort.split("_")

  const [products, total, categories] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: { [sortField]: sortOrder },
      skip: (page - 1) * limit,
      take: limit,
      include: { category: { select: { name: true, slug: true } } },
    }),
    prisma.product.count({ where }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ])

  const totalPages = Math.ceil(total / limit)

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-8">All Products</h1>

      <div className="flex gap-8">
        <aside className="w-56 shrink-0 hidden md:block">
          <ProductsFilter categories={categories} />
        </aside>

        <div className="flex-1">
          <div className="flex items-center justify-between mb-6">
            <p className="text-sm text-gray-500">{total} products found</p>
            <SortSelect sort={sort} />
          </div>

          {products.length === 0 ? (
            <div className="text-center py-20 text-gray-500">
              <p>No products found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-10">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <Link
                  key={p}
                  href={`/products?page=${p}&sort=${sort}${category ? `&category=${category}` : ""}${search ? `&search=${search}` : ""}`}
                  className={`w-9 h-9 flex items-center justify-center rounded-lg border text-sm font-medium transition ${
                    p === page
                      ? "bg-slate-900 text-white border-slate-900"
                      : "hover:bg-gray-100"
                  }`}
                >
                  {p}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}