import { getServerSession } from "next-auth"
import { authOptions } from "@/src/modules/identity/services/auth-options"
import { requestReturn } from "@/src/modules/returns/services/returns"
import { getRequestId, jsonError, jsonOk } from "@/src/server/http"
import { z } from "zod"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return jsonError("UNAUTHORIZED", "Login required", 401, getRequestId(req))
  const body = z
    .object({ orderId: z.string(), reason: z.string().min(3), type: z.enum(["RETURN", "REPLACE"]) })
    .parse(await req.json())
  try {
    return jsonOk(await requestReturn({ ...body, userId: session.user.id }), {
      status: 201,
      requestId: getRequestId(req),
    })
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "RETURN_FAILED",
      "Could not start return",
      400,
      getRequestId(req),
    )
  }
}
