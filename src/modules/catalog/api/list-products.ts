import { listQuerySchema } from "@/src/modules/catalog/validation/list-query"
import { listProducts } from "@/src/modules/catalog/services/list-products"
import { getRequestId, jsonError } from "@/src/server/http"
import { rateLimit } from "@/src/server/rate-limit"
import { NextResponse } from "next/server"

export async function listProductsHandler(req: Request) {
  const requestId = getRequestId(req)
  const ip = req.headers.get("x-forwarded-for") ?? "local"
  const limited = await rateLimit(`catalog:${ip}`, 120, 60)
  if (!limited.ok) return jsonError("RATE_LIMITED", "Too many requests", 429, requestId)

  const url = new URL(req.url)
  const parsed = listQuerySchema.safeParse(Object.fromEntries(url.searchParams.entries()))
  if (!parsed.success) {
    return jsonError(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid query",
      400,
      requestId,
    )
  }
  const result = await listProducts(parsed.data)
  return NextResponse.json({ ...result, requestId })
}
