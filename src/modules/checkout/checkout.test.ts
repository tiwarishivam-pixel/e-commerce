import { describe, expect, it } from "vitest"
import { placeOrderSchema } from "@/src/modules/checkout/validation/checkout"

describe("checkout validation", () => {
  it("rejects an invalid pincode", () => {
    const result = placeOrderSchema.safeParse({
      paymentMethod: "UPI",
      address: {
        name: "Asha",
        phone: "9876543210",
        line1: "12 MG Road",
        city: "Bengaluru",
        state: "KA",
        pincode: "56",
      },
    })
    expect(result.success).toBe(false)
  })
})
