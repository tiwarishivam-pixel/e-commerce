import { cookies } from "next/headers"
import { getServerSession } from "next-auth"
import { authOptions } from "@/src/modules/identity/services/auth-options"
import { getCart, mergeGuestCart } from "@/src/modules/cart/services/cart"
import { GUEST_CART_COOKIE, parseGuestCart } from "@/src/modules/cart/services/guest-cart"
import { getRequestId, jsonError, jsonOk } from "@/src/server/http"
import { assertSameOrigin } from "@/src/server/security"

export async function POST(req: Request) {
  const requestId = getRequestId(req)
  try {
    assertSameOrigin(req)
    const session = await getServerSession(authOptions)
    if (!session) return jsonError("UNAUTHORIZED", "Login required", 401, requestId)
    const jar = await cookies()
    const lines = parseGuestCart(jar.get(GUEST_CART_COOKIE)?.value)
    if (lines.length) await mergeGuestCart(session.user.id, lines)
    jar.set(GUEST_CART_COOKIE, "[]", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 })
    return jsonOk(await getCart(session.user.id), { requestId })
  } catch {
    return jsonError("INTERNAL", "Could not merge cart", 500, requestId)
  }
}
