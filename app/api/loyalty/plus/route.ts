import { getServerSession } from "next-auth"
import { authOptions } from "@/src/modules/identity/services/auth-options"
import { activatePlus } from "@/src/modules/loyalty/services/loyalty"
import { getRequestId, jsonError, jsonOk } from "@/src/server/http"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return jsonError("UNAUTHORIZED", "Login required", 401, getRequestId(req))
  return jsonOk(
    { plusUntil: await activatePlus(session.user.id) },
    { requestId: getRequestId(req) },
  )
}
