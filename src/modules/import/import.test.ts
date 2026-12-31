import { describe, expect, it } from "vitest"
import { catalogFileSchema, productSchema } from "@/src/modules/import/validation/catalog"

describe("catalog import validation", () => {
  it("accepts a valid product row", () => {
    const result = productSchema.safeParse({
      externalId: "mobiles-001",
      title: "Aaroh 5G Phone 1",
      brand: "Aaroh",
      categorySlug: "mobiles",
      sellerSlug: "nivaan-retail",
      description: "Phone",
      variants: [{ sku: "MOB-001", mrpPaise: 2000000, pricePaise: 1599900, stock: 4 }],
    })
    expect(result.success).toBe(true)
  })

  it("rejects a catalog file with the wrong version", () => {
    const result = catalogFileSchema.safeParse({ schemaVersion: 2, source: "x", products: [] })
    expect(result.success).toBe(false)
  })
})
