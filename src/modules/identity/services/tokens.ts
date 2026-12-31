import { createHash, randomBytes } from "node:crypto"
import { prisma } from "@/src/server/db"

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex")
}

export async function issueAuthToken(userId: string, type: string, hours = 24) {
  const token = randomBytes(32).toString("hex")
  await prisma.authToken.create({
    data: {
      userId,
      type,
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + hours * 60 * 60 * 1000),
    },
  })
  return token
}

export async function consumeAuthToken(token: string, type: string) {
  const row = await prisma.authToken.findUnique({ where: { tokenHash: hashToken(token) } })
  if (!row || row.type !== type || row.usedAt || row.expiresAt < new Date()) return null
  await prisma.authToken.update({ where: { id: row.id }, data: { usedAt: new Date() } })
  return row
}
