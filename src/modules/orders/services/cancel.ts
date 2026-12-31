import { prisma } from "@/src/server/db"

const CANCELLABLE = new Set(["PENDING_PAYMENT", "CONFIRMED", "PACKED"])

export async function cancelOrder(orderId: string, userId: string, role: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  })
  if (!order) throw new Error("NOT_FOUND")
  if (role !== "ADMIN" && order.userId !== userId) throw new Error("FORBIDDEN")
  if (!CANCELLABLE.has(order.status)) throw new Error("NOT_CANCELLABLE")

  await prisma.$transaction(async (tx) => {
    for (const item of order.items) {
      await tx.productVariant.update({
        where: { id: item.variantId },
        data: { stock: { increment: item.quantity } },
      })
    }
    await tx.order.update({
      where: { id: orderId },
      data: { status: "CANCELLED" },
    })
    await tx.orderEvent.create({
      data: { orderId, status: "CANCELLED", message: "Order cancelled" },
    })
  })
}
