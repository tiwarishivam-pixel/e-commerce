import { getServerSession } from "next-auth"
import { authOptions } from "@/src/modules/identity/services/auth-options"
import { cancelOrder } from "@/src/modules/orders/services/cancel"
import { getRequestId, jsonError, jsonOk } from "@/src/server/http"

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session) return jsonError("UNAUTHORIZED", "Login required", 401, getRequestId(req))
  const { id } = await params
  try {
    await cancelOrder(id, session.user.id, session.user.role)
    return jsonOk({ cancelled: true }, { requestId: getRequestId(req) })
  } catch (error) {
    const code = error instanceof Error ? error.message : "CANCEL_FAILED"
    return jsonError(
      code,
      "Could not cancel order",
      code === "FORBIDDEN" ? 403 : 400,
      getRequestId(req),
    )
  }
}
