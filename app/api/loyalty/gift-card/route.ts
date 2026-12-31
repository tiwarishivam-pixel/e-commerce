import { getServerSession } from "next-auth"
import { authOptions } from "@/src/modules/identity/services/auth-options"
import { issueGiftCard, redeemGiftCard } from "@/src/modules/loyalty/services/loyalty"
import { getRequestId, jsonError, jsonOk } from "@/src/server/http"
import { z } from "zod"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return jsonError("UNAUTHORIZED", "Login required", 401, getRequestId(req))
  const body = z
    .object({ action: z.enum(["issue", "redeem"]), code: z.string().optional() })
    .parse(await req.json())
  if (body.action === "issue") {
    return jsonOk({ code: await issueGiftCard(50000) }, { requestId: getRequestId(req) })
  }
  try {
    return jsonOk(
      { redeemedPaise: await redeemGiftCard(session.user.id, body.code ?? "") },
      { requestId: getRequestId(req) },
    )
  } catch {
    return jsonError("INVALID_GIFT_CARD", "Gift card is invalid", 400, getRequestId(req))
  }
}
