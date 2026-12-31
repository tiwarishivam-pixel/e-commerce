import { prisma } from "@/src/server/db"

export async function toggleWishlist(userId: string, variantId: string) {
  const existing = await prisma.wishlistItem.findUnique({
    where: { userId_variantId: { userId, variantId } },
  })
  if (existing) {
    await prisma.wishlistItem.delete({ where: { id: existing.id } })
    return { saved: false }
  }
  await prisma.wishlistItem.create({ data: { userId, variantId } })
  return { saved: true }
}

export async function listWishlist(userId: string) {
  return prisma.wishlistItem.findMany({
    where: { userId },
    include: {
      variant: { include: { product: { include: { images: { take: 1 } } } } },
    },
    orderBy: { createdAt: "desc" },
  })
}

export async function saveForLater(userId: string, variantId: string) {
  await prisma.cartItem.deleteMany({ where: { userId, variantId } })
  await prisma.savedItem.upsert({
    where: { userId_variantId: { userId, variantId } },
    update: {},
    create: { userId, variantId },
  })
}

export async function listSaved(userId: string) {
  return prisma.savedItem.findMany({
    where: { userId },
    include: { variant: { include: { product: true } } },
  })
}

export async function toggleCompare(userId: string, productId: string) {
  const count = await prisma.compareItem.count({ where: { userId } })
  const existing = await prisma.compareItem.findUnique({
    where: { userId_productId: { userId, productId } },
  })
  if (existing) {
    await prisma.compareItem.delete({ where: { id: existing.id } })
    return { compared: false }
  }
  if (count >= 4) throw new Error("COMPARE_LIMIT")
  await prisma.compareItem.create({ data: { userId, productId } })
  return { compared: true }
}
