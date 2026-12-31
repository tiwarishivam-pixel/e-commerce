import { prisma } from "@/src/server/db"

export async function getSellerForUser(userId: string, email?: string | null) {
  const own = await prisma.seller.findUnique({ where: { userId } })
  if (own) return own
  if (email === "seller@nivaan.local") {
    const retail = await prisma.seller.findUnique({ where: { slug: "nivaan-retail" } })
    if (retail) {
      return prisma.seller.update({ where: { id: retail.id }, data: { userId } })
    }
  }
  return null
}

export async function listSellerProducts(sellerId: string) {
  return prisma.product.findMany({
    where: { sellerId },
    orderBy: { updatedAt: "desc" },
    take: 40,
    include: { variants: true },
  })
}

export async function listSellerOrders(sellerId: string) {
  return prisma.orderItem.findMany({
    where: { sellerId },
    orderBy: { id: "desc" },
    take: 30,
    include: { order: true },
  })
}

export async function updateSellerStock(sellerId: string, variantId: string, stock: number) {
  const variant = await prisma.productVariant.findUnique({
    where: { id: variantId },
    include: { product: true },
  })
  if (!variant || variant.product.sellerId !== sellerId) {
    throw new Error("FORBIDDEN")
  }
  return prisma.productVariant.update({
    where: { id: variantId },
    data: { stock },
  })
}
