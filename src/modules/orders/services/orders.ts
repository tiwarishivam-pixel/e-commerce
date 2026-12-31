import { prisma } from "@/src/server/db"

export async function listOrders(userId: string, role: string) {
  return prisma.order.findMany({
    where: role === "ADMIN" ? {} : { userId },
    orderBy: { createdAt: "desc" },
    include: { items: true },
  })
}

export async function getOrderForUser(orderId: string, userId: string, role: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true, events: { orderBy: { createdAt: "asc" } }, payments: true },
  })
  if (!order) return null
  if (role !== "ADMIN" && order.userId !== userId) return null
  return order
}
