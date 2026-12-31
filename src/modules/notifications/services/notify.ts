import { prisma } from "@/src/server/db"

export async function notify(userId: string, title: string, body: string, href?: string) {
  return prisma.notification.create({ data: { userId, title, body, href } })
}

export async function listNotifications(userId: string) {
  return prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 50,
  })
}
