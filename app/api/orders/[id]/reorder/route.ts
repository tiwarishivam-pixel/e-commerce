import { getServerSession } from "next-auth"
import { authOptions } from "@/src/modules/identity/services/auth-options"
import { addToCart } from "@/src/modules/cart/services/cart"
import { getOrderForUser } from "@/src/modules/orders/services/orders"
import { getRequestId, jsonError, jsonOk } from "@/src/server/http"
import { assertSameOrigin } from "@/src/server/security"

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const requestId = getRequestId(req)
  try {
    assertSameOrigin(req)
    const session = await getServerSession(authOptions)
    if (!session) return jsonError("UNAUTHORIZED", "Login required", 401, requestId)
    const { id } = await params
    const order = await getOrderForUser(id, session.user.id, session.user.role)
    if (!order) return jsonError("NOT_FOUND", "Order not found", 404, requestId)
    for (const item of order.items) {
      await addToCart(session.user.id, item.variantId, item.quantity)
    }
    return jsonOk({ added: order.items.length }, { requestId })
  } catch {
    return jsonError("REORDER_FAILED", "Could not reorder these items", 400, requestId)
  }
}
