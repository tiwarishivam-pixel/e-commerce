import { getServerSession } from "next-auth"
import { authOptions } from "@/src/modules/identity/services/auth-options"
import { addToCart, getCart } from "@/src/modules/cart/services/cart"
import { getRequestId, jsonError, jsonOk } from "@/src/server/http"
import { assertSameOrigin } from "@/src/server/security"
import { z } from "zod"

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return jsonError("UNAUTHORIZED", "Login required", 401, getRequestId(req))
  return jsonOk(await getCart(session.user.id), { requestId: getRequestId(req) })
}

export async function POST(req: Request) {
  const requestId = getRequestId(req)
  try {
    assertSameOrigin(req)
    const session = await getServerSession(authOptions)
    if (!session) return jsonError("UNAUTHORIZED", "Login required", 401, requestId)
    const body = z
      .object({ variantId: z.string(), quantity: z.number().int().min(1).default(1) })
      .parse(await req.json())
    await addToCart(session.user.id, body.variantId, body.quantity)
    return jsonOk(await getCart(session.user.id), { requestId })
  } catch (error) {
    if (error instanceof Error && error.message === "INSUFFICIENT_STOCK") {
      return jsonError("INSUFFICIENT_STOCK", "Not enough stock", 409, requestId)
    }
    return jsonError("INTERNAL", "Could not update cart", 500, requestId)
  }
}
