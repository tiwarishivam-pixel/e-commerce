import { getProductBySlug } from "@/src/modules/catalog/services/get-product"
import { getRequestId, jsonError, jsonOk } from "@/src/server/http"

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const requestId = getRequestId(req)
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) return jsonError("NOT_FOUND", "Product not found", 404, requestId)
  return jsonOk(product, { requestId })
}
