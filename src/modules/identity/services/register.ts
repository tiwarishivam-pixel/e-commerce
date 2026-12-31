import { prisma } from "@/src/server/db"
import { hashPassword } from "@/src/modules/identity/services/password"
import { issueAuthToken } from "@/src/modules/identity/services/tokens"
import { sendSandboxEmail } from "@/src/modules/identity/services/mailbox"
import type { z } from "zod"
import type { registerSchema } from "@/src/modules/identity/validation/auth"

export async function registerUser(input: z.infer<typeof registerSchema>) {
  const email = input.email.toLowerCase()
  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    throw new Error("EMAIL_IN_USE")
  }
  const user = await prisma.user.create({
    data: {
      name: input.name,
      email,
      passwordHash: await hashPassword(input.password),
    },
  })
  const token = await issueAuthToken(user.id, "EMAIL_VERIFY", 48)
  const url = `${process.env.APP_URL ?? "http://localhost:3000"}/verify-email?token=${token}`
  await sendSandboxEmail(email, "Verify your Nivaan account", `Open this link to verify: ${url}`)
  return { id: user.id, email: user.email }
}
