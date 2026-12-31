import { listBrands } from "@/src/modules/catalog/services/get-product"
import { getRequestId, jsonOk } from "@/src/server/http"

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q") ?? undefined
  return jsonOk(await listBrands(q), { requestId: getRequestId(req) })
}
