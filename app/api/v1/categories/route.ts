import { listCategories } from "@/src/modules/catalog/services/get-product"
import { getRequestId, jsonOk } from "@/src/server/http"

export async function GET(req: Request) {
  return jsonOk(await listCategories(), { requestId: getRequestId(req) })
}
