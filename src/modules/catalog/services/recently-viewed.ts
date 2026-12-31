import { prisma } from "@/src/server/db"
import { listProducts } from "@/src/modules/catalog/services/list-products"

export async function recordRecentlyViewed(userId: string, productId: string) {
  await prisma.recentlyViewed.upsert({
    where: { userId_productId: { userId, productId } },
    update: { viewedAt: new Date() },
    create: { userId, productId },
  })
}

export async function listRecentlyViewed(userId: string) {
  const rows = await prisma.recentlyViewed.findMany({
    where: { userId },
    orderBy: { viewedAt: "desc" },
    take: 6,
  })
  const products = await prisma.product.findMany({
    where: { id: { in: rows.map((row) => row.productId) }, status: "LIVE" },
    include: {
      brand: { select: { name: true } },
      category: { select: { name: true, slug: true } },
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
      variants: { select: { mrpPaise: true, pricePaise: true, stock: true } },
    },
  })
  const byId = new Map(products.map((product) => [product.id, product]))
  return rows.flatMap((row) => {
    const product = byId.get(row.productId)
    if (!product) return []
    const cheapest = [...product.variants].sort((a, b) => a.pricePaise - b.pricePaise)[0]
    return [
      {
        id: product.id,
        slug: product.slug,
        title: product.title,
        brand: product.brand.name,
        category: product.category.name,
        categorySlug: product.category.slug,
        image: product.images[0]?.url ?? null,
        ratingAvg: product.ratingAvg,
        ratingCount: product.ratingCount,
        mrpPaise: cheapest?.mrpPaise ?? 0,
        pricePaise: cheapest?.pricePaise ?? 0,
        stock: product.variants.reduce((sum, variant) => sum + variant.stock, 0),
      },
    ]
  })
}

export async function fallbackFeed() {
  const result = await listProducts({ page: 1, pageSize: 6, sort: "newest" })
  return result.data
}
