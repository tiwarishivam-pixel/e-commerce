import { prisma } from "@/lib/prisma"
import OrdersClient from "./orders-client"

export default async function OrdersPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { name: true, email: true } },
      items: {
        include: { product: { select: { name: true } } },
      },
      discount: { select: { code: true } },
    },
  })

  return <OrdersClient initialOrders={orders} />
}