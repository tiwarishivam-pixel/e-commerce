import { prisma } from "@/src/server/db"
import type { ListQuery } from "@/src/modules/catalog/validation/list-query"
import type { ProductCardModel } from "@/src/modules/catalog/types"

function toCard(product: {
  id: string
  slug: string
  title: string
  ratingAvg: number
  ratingCount: number
  brand: { name: string }
  category: { name: string; slug: string }
  images: { url: string }[]
  variants: { mrpPaise: number; pricePaise: number; stock: number }[]
}): ProductCardModel {
  const cheapest = [...product.variants].sort((a, b) => a.pricePaise - b.pricePaise)[0]
  return {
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
    stock: product.variants.reduce((sum, v) => sum + v.stock, 0),
  }
}

export async function listProducts(query: ListQuery) {
  const where = {
    status: "LIVE" as const,
    ...(query.category ? { category: { slug: query.category } } : {}),
    ...(query.brand ? { brand: { slug: query.brand } } : {}),
    ...(query.rating ? { ratingAvg: { gte: query.rating } } : {}),
    ...(query.q
      ? {
          OR: [
            { title: { contains: query.q, mode: "insensitive" as const } },
            { description: { contains: query.q, mode: "insensitive" as const } },
            { brand: { name: { contains: query.q, mode: "insensitive" as const } } },
          ],
        }
      : {}),
    ...(query.minPrice || query.maxPrice || query.inStock === "true"
      ? {
          variants: {
            some: {
              ...(query.minPrice ? { pricePaise: { gte: query.minPrice } } : {}),
              ...(query.maxPrice ? { pricePaise: { lte: query.maxPrice } } : {}),
              ...(query.inStock === "true" ? { stock: { gt: 0 } } : {}),
            },
          },
        }
      : {}),
  }

  const orderBy =
    query.sort === "newest"
      ? { createdAt: "desc" as const }
      : query.sort === "rating"
        ? { ratingAvg: "desc" as const }
        : { popularity: "desc" as const }

  const [rows, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      include: {
        brand: { select: { name: true } },
        category: { select: { name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
        variants: { select: { mrpPaise: true, pricePaise: true, stock: true } },
      },
    }),
    prisma.product.count({ where }),
  ])

  let data = rows.map(toCard)
  if (query.sort === "price_asc") data = data.sort((a, b) => a.pricePaise - b.pricePaise)
  if (query.sort === "price_desc") data = data.sort((a, b) => b.pricePaise - a.pricePaise)
  if (query.sort === "discount") {
    data = data.sort((a, b) => b.mrpPaise - b.pricePaise - (a.mrpPaise - a.pricePaise))
  }

  return {
    data,
    page: query.page,
    pageSize: query.pageSize,
    total,
    totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
  }
}
