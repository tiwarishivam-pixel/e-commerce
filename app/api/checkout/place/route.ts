import { getServerSession } from "next-auth"
import { authOptions } from "@/src/modules/identity/services/auth-options"
import { placeOrderSchema } from "@/src/modules/checkout/validation/checkout"
import { placeOrder } from "@/src/modules/checkout/services/place-order"
import { getRequestId, jsonError, jsonOk } from "@/src/server/http"
import { assertSameOrigin } from "@/src/server/security"

export async function POST(req: Request) {
  const requestId = getRequestId(req)
  try {
    assertSameOrigin(req)
    const session = await getServerSession(authOptions)
    if (!session) return jsonError("UNAUTHORIZED", "Login required", 401, requestId)
    const key = req.headers.get("idempotency-key")
    if (!key)
      return jsonError("IDEMPOTENCY_REQUIRED", "Idempotency-Key header required", 400, requestId)
    const parsed = placeOrderSchema.safeParse(await req.json())
    if (!parsed.success) {
      return jsonError(
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Invalid checkout",
        400,
        requestId,
      )
    }
    const order = await placeOrder(session.user.id, parsed.data, key)
    return jsonOk({ id: order.id, totalPaise: order.totalPaise }, { status: 201, requestId })
  } catch (error) {
    const message = error instanceof Error ? error.message : "CHECKOUT_FAILED"
    return jsonError(message, "Could not place order", 400, requestId)
  }
}
