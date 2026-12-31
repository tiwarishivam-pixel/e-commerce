import { getAiProvider } from "@/src/modules/ai/provider"
import { getRequestId, jsonOk } from "@/src/server/http"

export async function POST(req: Request) {
  const body = (await req.json()) as { filename?: string }
  const listing = await getAiProvider().listingFromPhoto(body.filename ?? "product.jpg")
  return jsonOk(listing, { requestId: getRequestId(req) })
}
