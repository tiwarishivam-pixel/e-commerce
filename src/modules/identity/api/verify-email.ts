import { prisma } from "@/src/server/db"
import { consumeAuthToken } from "@/src/modules/identity/services/tokens"
import { jsonError, jsonOk, getRequestId } from "@/src/server/http"

export async function verifyEmailHandler(req: Request) {
  const requestId = getRequestId(req)
  const token = new URL(req.url).searchParams.get("token")
  if (!token) return jsonError("VALIDATION_ERROR", "Missing token", 400, requestId)
  const row = await consumeAuthToken(token, "EMAIL_VERIFY")
  if (!row)
    return jsonError("INVALID_TOKEN", "Verification link is invalid or expired", 400, requestId)
  await prisma.user.update({
    where: { id: row.userId },
    data: { emailVerifiedAt: new Date() },
  })
  return jsonOk({ verified: true }, { requestId })
}
