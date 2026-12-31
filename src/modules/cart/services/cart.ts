import { prisma } from "@/src/server/db"

export async function getCart(userId: string) {
  const items = await prisma.cartItem.findMany({
    where: { userId },
    include: {
      variant: {
        include: {
          product: { include: { images: { take: 1 }, seller: true } },
        },
      },
    },
  })
  const lines = items.map((item) => ({
    id: item.id,
    variantId: item.variantId,
    quantity: item.quantity,
    title: item.variant.product.title,
    slug: item.variant.product.slug,
    image: item.variant.product.images[0]?.url ?? null,
    seller: item.variant.product.seller.storeName,
    size: item.variant.size,
    color: item.variant.color,
    mrpPaise: item.variant.mrpPaise,
    pricePaise: item.variant.pricePaise,
    stock: item.variant.stock,
  }))
  const mrpPaise = lines.reduce((sum, line) => sum + line.mrpPaise * line.quantity, 0)
  const pricePaise = lines.reduce((sum, line) => sum + line.pricePaise * line.quantity, 0)
  return { lines, mrpPaise, pricePaise, discountPaise: mrpPaise - pricePaise }
}

export async function mergeGuestCart(
  userId: string,
  lines: Array<{ variantId: string; quantity: number }>,
) {
  for (const line of lines) {
    try {
      await addToCart(userId, line.variantId, line.quantity)
    } catch {
      // Skip a guest line that is out of stock rather than blocking login.
    }
  }
}

export async function addToCart(userId: string, variantId: string, quantity = 1) {
  const variant = await prisma.productVariant.findUnique({ where: { id: variantId } })
  if (!variant || variant.stock < quantity) throw new Error("INSUFFICIENT_STOCK")
  return prisma.cartItem.upsert({
    where: { userId_variantId: { userId, variantId } },
    update: { quantity: { increment: quantity } },
    create: { userId, variantId, quantity },
  })
}

export async function updateCartQty(userId: string, variantId: string, quantity: number) {
  if (quantity <= 0) {
    await prisma.cartItem.deleteMany({ where: { userId, variantId } })
    return
  }
  await prisma.cartItem.update({
    where: { userId_variantId: { userId, variantId } },
    data: { quantity },
  })
}
