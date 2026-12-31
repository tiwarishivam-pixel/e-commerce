import { getServerSession } from "next-auth"
import { authOptions } from "@/src/modules/identity/services/auth-options"
import { runCatalogImport } from "@/src/modules/import/services/run-import"
import { catalogFileSchema, productSchema } from "@/src/modules/import/validation/catalog"
import { getSellerForUser } from "@/src/modules/sellers/services/seller"
import { getRequestId, jsonError, jsonOk } from "@/src/server/http"
import { assertSameOrigin } from "@/src/server/security"

export async function POST(req: Request) {
  const requestId = getRequestId(req)
  try {
    assertSameOrigin(req)
    const session = await getServerSession(authOptions)
    if (!session || (session.user.role !== "SELLER" && session.user.role !== "ADMIN")) {
      return jsonError("FORBIDDEN", "Seller or admin access required", 403, requestId)
    }
    const raw = await req.json()
    const file = catalogFileSchema.parse(raw)
    if (session.user.role === "SELLER") {
      const seller = await getSellerForUser(session.user.id, session.user.email)
      if (!seller) return jsonError("FORBIDDEN", "No seller profile", 403, requestId)
      const foreign = file.products.some((row) => {
        const parsed = productSchema.safeParse(row)
        return parsed.success && parsed.data.sellerSlug !== seller.slug
      })
      if (foreign) {
        return jsonError(
          "FORBIDDEN",
          "Sellers can import only their own store catalog",
          403,
          requestId,
        )
      }
    }
    const report = await runCatalogImport(file)
    return jsonOk(report, { requestId })
  } catch {
    return jsonError("VALIDATION_ERROR", "Catalog JSON is invalid", 400, requestId)
  }
}
