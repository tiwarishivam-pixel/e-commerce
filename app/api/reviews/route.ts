import { getServerSession } from "next-auth"
import { authOptions } from "@/src/modules/identity/services/auth-options"
import { createReview } from "@/src/modules/reviews/services/reviews"
import { getRequestId, jsonError, jsonOk } from "@/src/server/http"
import { z } from "zod"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return jsonError("UNAUTHORIZED", "Login required", 401, getRequestId(req))
  const body = z
    .object({
      productId: z.string(),
      rating: z.number().int().min(1).max(5),
      title: z.string().min(2),
      body: z.string().min(4),
    })
    .parse(await req.json())
  try {
    const review = await createReview({
      ...body,
      userId: session.user.id,
      authorName: session.user.name ?? "Shopper",
    })
    return jsonOk(review, { status: 201, requestId: getRequestId(req) })
  } catch (error) {
    if (error instanceof Error && error.message === "REVIEW_REQUIRES_DELIVERY") {
      return jsonError(
        "REVIEW_REQUIRES_DELIVERY",
        "Reviews open after the order is delivered",
        403,
        getRequestId(req),
      )
    }
    return jsonError("INTERNAL", "Could not save review", 500, getRequestId(req))
  }
}
