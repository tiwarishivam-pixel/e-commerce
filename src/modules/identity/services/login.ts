import { prisma } from "@/src/server/db"
import { verifyPassword } from "@/src/modules/identity/services/password"
import { authenticator } from "@/src/modules/identity/services/totp"

const MAX_FAILURES = 5
const LOCK_MINUTES = 15

export async function authorizeCredentials(email: string, password: string, totp?: string) {
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } })
  if (!user || !user.passwordHash || user.status !== "ACTIVE") return null

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    throw new Error("ACCOUNT_LOCKED")
  }

  const valid = await verifyPassword(user.passwordHash, password)
  if (!valid) {
    const failedLogins = user.failedLogins + 1
    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLogins,
        lockedUntil:
          failedLogins >= MAX_FAILURES
            ? new Date(Date.now() + LOCK_MINUTES * 60 * 1000)
            : user.lockedUntil,
      },
    })
    return null
  }

  if (user.totpEnabled) {
    if (!totp || !user.totpSecret || !authenticator.verify(user.totpSecret, totp)) {
      throw new Error("TOTP_REQUIRED")
    }
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { failedLogins: 0, lockedUntil: null },
  })

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    image: user.image,
  }
}
