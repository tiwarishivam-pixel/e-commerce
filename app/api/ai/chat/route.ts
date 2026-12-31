import { getAiProvider } from "@/src/modules/ai/provider"
import { listProducts } from "@/src/modules/catalog/services/list-products"
import { getRequestId, jsonError, jsonOk } from "@/src/server/http"
import { z } from "zod"

export async function POST(req: Request) {
  const requestId = getRequestId(req)
  const parsed = z.object({ message: z.string().min(1).max(500) }).safeParse(await req.json())
  if (!parsed.success) return jsonError("VALIDATION_ERROR", "Message required", 400, requestId)

  const message = parsed.data.message
  const search = await listProducts({
    q: message.replace(/find|search|under|compare/gi, "").trim() || message,
    page: 1,
    pageSize: 4,
  })
  const reply = await getAiProvider().complete(message)
  return jsonOk({ reply, products: search.data }, { requestId })
}
