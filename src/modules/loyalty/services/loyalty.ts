import { createHash, randomBytes } from "node:crypto"
import { prisma } from "@/src/server/db"

export async function activatePlus(userId: string) {
  const plusUntil = new Date()
  plusUntil.setMonth(plusUntil.getMonth() + 1)
  await prisma.user.update({ where: { id: userId }, data: { plusUntil } })
  await prisma.user.update({
    where: { id: userId },
    data: { points: { increment: 50 } },
  })
  return plusUntil
}

export async function issueGiftCard(amountPaise: number) {
  const code = `NVN-${randomBytes(4).toString("hex").toUpperCase()}`
  await prisma.giftCard.create({
    data: {
      codeHash: createHash("sha256").update(code).digest("hex"),
      codeLast4: code.slice(-4),
      balancePaise: amountPaise,
    },
  })
  return code
}

export async function redeemGiftCard(userId: string, code: string) {
  const codeHash = createHash("sha256").update(code.trim().toUpperCase()).digest("hex")
  const card = await prisma.giftCard.findUnique({ where: { codeHash } })
  if (!card || card.balancePaise <= 0) throw new Error("INVALID_GIFT_CARD")
  await prisma.$transaction([
    prisma.giftCard.update({ where: { id: card.id }, data: { balancePaise: 0 } }),
    prisma.user.update({
      where: { id: userId },
      data: { points: { increment: Math.round(card.balancePaise / 100) } },
    }),
  ])
  return card.balancePaise
}
