import { prisma } from "@/src/server/db"

export async function requestReturn(input: {
  orderId: string
  userId: string
  reason: string
  type: "RETURN" | "REPLACE"
}) {
  const order = await prisma.order.findUnique({ where: { id: input.orderId } })
  if (!order || order.userId !== input.userId) throw new Error("FORBIDDEN")
  if (order.status !== "DELIVERED") throw new Error("NOT_DELIVERED")
  const request = await prisma.returnRequest.create({
    data: {
      orderId: input.orderId,
      userId: input.userId,
      reason: input.reason,
      type: input.type,
    },
  })
  await prisma.order.update({
    where: { id: input.orderId },
    data: { status: "RETURN_REQUESTED" },
  })
  return request
}
