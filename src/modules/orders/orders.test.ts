import { describe, expect, it } from "vitest"
import { getOrderForUser } from "@/src/modules/orders/services/orders"

describe("order access", () => {
  it("exposes an ownership check helper", () => {
    expect(typeof getOrderForUser).toBe("function")
  })
})
