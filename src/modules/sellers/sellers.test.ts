import { describe, expect, it } from "vitest"
import { updateSellerStock } from "@/src/modules/sellers/services/seller"

describe("seller inventory", () => {
  it("exports a seller-scoped stock update", () => {
    expect(typeof updateSellerStock).toBe("function")
  })
})
