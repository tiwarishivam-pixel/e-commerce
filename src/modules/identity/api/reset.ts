import { prisma } from "@/src/server/db"
import { jsonError, jsonOk, getRequestId } from "@/src/server/http"
import { resetConfirmSchema, resetRequestSchema } from "@/src/modules/identity/validation/auth"
import { consumeAuthToken, issueAuthToken } from "@/src/modules/identity/services/tokens"
import { sendSandboxEmail } from "@/src/modules/identity/services/mailbox"
import { hashPassword } from "@/src/modules/identity/services/password"
import { assertSameOrigin } from "@/src/server/security"

export async function resetRequestHandler(req: Request) {
  const requestId = getRequestId(req)
  try {
    assertSameOrigin(req)
    const parsed = resetRequestSchema.safeParse(await req.json())
    if (!parsed.success) return jsonError("VALIDATION_ERROR", "Invalid email", 400, requestId)
    const user = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } })
    if (user) {
      const token = await issueAuthToken(user.id, "PASSWORD_RESET", 2)
      const url = `${process.env.APP_URL ?? "http://localhost:3000"}/reset-password?token=${token}`
      await sendSandboxEmail(user.email, "Reset your Nivaan password", `Reset link: ${url}`)
    }
    return jsonOk({ sent: true }, { requestId })
  } catch {
    return jsonError("INTERNAL", "Could not start reset", 500, requestId)
  }
}

export async function resetConfirmHandler(req: Request) {
  const requestId = getRequestId(req)
  try {
    assertSameOrigin(req)
    const parsed = resetConfirmSchema.safeParse(await req.json())
    if (!parsed.success)
      return jsonError("VALIDATION_ERROR", "Invalid reset payload", 400, requestId)
    const row = await consumeAuthToken(parsed.data.token, "PASSWORD_RESET")
    if (!row) return jsonError("INVALID_TOKEN", "Reset link is invalid or expired", 400, requestId)
    await prisma.user.update({
      where: { id: row.userId },
      data: {
        passwordHash: await hashPassword(parsed.data.password),
        failedLogins: 0,
        lockedUntil: null,
      },
    })
    return jsonOk({ reset: true }, { requestId })
  } catch {
    return jsonError("INTERNAL", "Could not reset password", 500, requestId)
  }
}
