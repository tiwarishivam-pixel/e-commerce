import { getServerSession } from "next-auth"
import { authOptions } from "@/src/modules/identity/services/auth-options"
import { getSellerForUser, updateSellerStock } from "@/src/modules/sellers/services/seller"
import { getRequestId, jsonError, jsonOk } from "@/src/server/http"
import { assertSameOrigin } from "@/src/server/security"
import { z } from "zod"

export async function PATCH(req: Request) {
  const requestId = getRequestId(req)
  try {
    assertSameOrigin(req)
    const session = await getServerSession(authOptions)
    if (!session || (session.user.role !== "SELLER" && session.user.role !== "ADMIN")) {
      return jsonError("FORBIDDEN", "Seller access required", 403, requestId)
    }
    const seller = await getSellerForUser(session.user.id, session.user.email)
    if (!seller) return jsonError("FORBIDDEN", "No seller profile", 403, requestId)
    const body = z
      .object({ variantId: z.string(), stock: z.number().int().min(0).max(100000) })
      .parse(await req.json())
    const variant = await updateSellerStock(seller.id, body.variantId, body.stock)
    return jsonOk({ id: variant.id, stock: variant.stock }, { requestId })
  } catch (error) {
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return jsonError("FORBIDDEN", "You cannot edit another seller's SKU", 403, requestId)
    }
    return jsonError("INTERNAL", "Could not update stock", 500, requestId)
  }
}
