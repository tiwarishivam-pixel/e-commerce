import { prisma } from "@/src/server/db"
import type { ProductDetailModel } from "@/src/modules/catalog/types"

export async function getProductBySlug(slug: string): Promise<ProductDetailModel | null> {
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      brand: true,
      category: true,
      seller: true,
      images: { orderBy: { sortOrder: "asc" } },
      variants: true,
    },
  })
  if (!product || product.status !== "LIVE") return null
  const cheapest = [...product.variants].sort((a, b) => a.pricePaise - b.pricePaise)[0]
  return {
    id: product.id,
    slug: product.slug,
    title: product.title,
    brand: product.brand.name,
    category: product.category.name,
    categorySlug: product.category.slug,
    image: product.images[0]?.url ?? null,
    images: product.images.map((img) => img.url),
    ratingAvg: product.ratingAvg,
    ratingCount: product.ratingCount,
    mrpPaise: cheapest?.mrpPaise ?? 0,
    pricePaise: cheapest?.pricePaise ?? 0,
    stock: product.variants.reduce((sum, v) => sum + v.stock, 0),
    description: product.description,
    specs: (product.specs as Record<string, string>) ?? {},
    returnDays: product.returnDays,
    codEligible: product.codEligible,
    seller: {
      name: product.seller.storeName,
      slug: product.seller.slug,
      ratingAvg: product.seller.ratingAvg,
    },
    variants: product.variants.map((v) => ({
      id: v.id,
      sku: v.sku,
      size: v.size,
      color: v.color,
      mrpPaise: v.mrpPaise,
      pricePaise: v.pricePaise,
      stock: v.stock,
    })),
  }
}

export async function listCategories() {
  return prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  })
}

export async function listBrands(q?: string) {
  return prisma.brand.findMany({
    where: q ? { name: { contains: q, mode: "insensitive" } } : undefined,
    orderBy: { name: "asc" },
    take: 50,
  })
}

export async function suggest(q: string) {
  if (q.trim().length < 2) return []
  return prisma.product.findMany({
    where: { status: "LIVE", title: { contains: q, mode: "insensitive" } },
    take: 8,
    select: { title: true, slug: true },
  })
}
