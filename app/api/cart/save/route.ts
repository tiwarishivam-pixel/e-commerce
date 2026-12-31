import { getServerSession } from "next-auth"
import { authOptions } from "@/src/modules/identity/services/auth-options"
import { saveForLater } from "@/src/modules/cart/services/saved"
import { getCart } from "@/src/modules/cart/services/cart"
import { getRequestId, jsonError, jsonOk } from "@/src/server/http"
import { z } from "zod"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return jsonError("UNAUTHORIZED", "Login required", 401, getRequestId(req))
  const body = z.object({ variantId: z.string() }).parse(await req.json())
  await saveForLater(session.user.id, body.variantId)
  return jsonOk(await getCart(session.user.id), { requestId: getRequestId(req) })
}
