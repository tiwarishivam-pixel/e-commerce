import { describe, expect, it } from "vitest"
import {
  parseGuestCart,
  setGuestQty,
  upsertGuestLine,
} from "@/src/modules/cart/services/guest-cart"
import { canReadOrder } from "@/src/modules/orders/services/orders"
import { placeOrderSchema } from "@/src/modules/checkout/validation/checkout"

describe("guest cart", () => {
  it("ignores a tampered cookie payload", () => {
    expect(parseGuestCart("{not-json")).toEqual([])
    expect(parseGuestCart(JSON.stringify([{ variantId: "v1", quantity: 99 }]))).toEqual([])
  })

  it("merges quantities and removes a zero line", () => {
    const added = upsertGuestLine([{ variantId: "v1", quantity: 1 }], "v1", 2)
    expect(added[0]?.quantity).toBe(3)
    expect(setGuestQty(added, "v1", 0)).toEqual([])
  })
})

describe("order ownership", () => {
  it("blocks another shopper from reading an order", () => {
    expect(canReadOrder("owner", "intruder", "CUSTOMER")).toBe(false)
    expect(canReadOrder("owner", "owner", "CUSTOMER")).toBe(true)
    expect(canReadOrder("owner", "admin", "ADMIN")).toBe(true)
  })
})

describe("checkout totals", () => {
  it("does not accept a client-supplied total", () => {
    const parsed = placeOrderSchema.safeParse({
      paymentMethod: "UPI",
      totalPaise: 1,
      address: {
        name: "Asha",
        phone: "9876543210",
        line1: "12 MG Road",
        city: "Bengaluru",
        state: "KA",
        pincode: "560001",
      },
    })
    expect(parsed.success).toBe(true)
    if (parsed.success) {
      expect("totalPaise" in parsed.data).toBe(false)
    }
  })
})
