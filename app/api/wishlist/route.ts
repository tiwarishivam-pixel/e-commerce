import { getServerSession } from "next-auth"
import { authOptions } from "@/src/modules/identity/services/auth-options"
import { listWishlist, toggleWishlist } from "@/src/modules/cart/services/saved"
import { getRequestId, jsonError, jsonOk } from "@/src/server/http"
import { z } from "zod"

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return jsonError("UNAUTHORIZED", "Login required", 401, getRequestId(req))
  return jsonOk(await listWishlist(session.user.id), { requestId: getRequestId(req) })
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return jsonError("UNAUTHORIZED", "Login required", 401, getRequestId(req))
  const body = z.object({ variantId: z.string() }).parse(await req.json())
  return jsonOk(await toggleWishlist(session.user.id, body.variantId), {
    requestId: getRequestId(req),
  })
}
