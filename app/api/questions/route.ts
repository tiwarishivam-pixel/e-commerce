import { getServerSession } from "next-auth"
import { authOptions } from "@/src/modules/identity/services/auth-options"
import { askQuestion } from "@/src/modules/reviews/services/reviews"
import { getRequestId, jsonError, jsonOk } from "@/src/server/http"
import { z } from "zod"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return jsonError("UNAUTHORIZED", "Login required", 401, getRequestId(req))
  const body = z.object({ productId: z.string(), body: z.string().min(4) }).parse(await req.json())
  return jsonOk(await askQuestion(body.productId, session.user.id, body.body), {
    status: 201,
    requestId: getRequestId(req),
  })
}
