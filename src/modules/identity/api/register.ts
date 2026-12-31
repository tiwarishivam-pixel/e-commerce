import { registerSchema } from "@/src/modules/identity/validation/auth"
import { registerUser } from "@/src/modules/identity/services/register"
import { jsonError, jsonOk, getRequestId } from "@/src/server/http"
import { rateLimit } from "@/src/server/rate-limit"
import { assertSameOrigin } from "@/src/server/security"

export async function registerHandler(req: Request) {
  const requestId = getRequestId(req)
  try {
    assertSameOrigin(req)
    const ip = req.headers.get("x-forwarded-for") ?? "local"
    const limited = await rateLimit(`register:${ip}`, 10, 60)
    if (!limited.ok) return jsonError("RATE_LIMITED", "Too many attempts", 429, requestId)

    const body = await req.json()
    const parsed = registerSchema.safeParse(body)
    if (!parsed.success) {
      return jsonError(
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Invalid input",
        400,
        requestId,
      )
    }
    const user = await registerUser(parsed.data)
    return jsonOk(user, { status: 201, requestId })
  } catch (error) {
    if (error instanceof Error && error.message === "EMAIL_IN_USE") {
      return jsonError("EMAIL_IN_USE", "Email already in use", 409, requestId)
    }
    if (error instanceof Error && error.message.startsWith("CSRF_")) {
      return jsonError("CSRF", "Invalid request origin", 403, requestId)
    }
    return jsonError("INTERNAL", "Could not create account", 500, requestId)
  }
}
