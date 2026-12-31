import { prisma } from "@/src/server/db"

export async function reserveStock(variantId: string, quantity: number, ttlMinutes = 15) {
  return prisma.$transaction(async (tx) => {
    const updated = await tx.$executeRaw`
      UPDATE "ProductVariant"
      SET stock = stock - ${quantity}
      WHERE id = ${variantId} AND stock >= ${quantity}
    `
    if (updated !== 1) {
      throw new Error("INSUFFICIENT_STOCK")
    }
    return tx.inventoryReservation.create({
      data: {
        variantId,
        quantity,
        expiresAt: new Date(Date.now() + ttlMinutes * 60 * 1000),
      },
    })
  })
}

export async function releaseExpiredReservations() {
  const expired = await prisma.inventoryReservation.findMany({
    where: { released: false, expiresAt: { lt: new Date() }, orderId: null },
  })
  for (const row of expired) {
    await prisma.$transaction([
      prisma.productVariant.update({
        where: { id: row.variantId },
        data: { stock: { increment: row.quantity } },
      }),
      prisma.inventoryReservation.update({
        where: { id: row.id },
        data: { released: true },
      }),
    ])
  }
  return expired.length
}
