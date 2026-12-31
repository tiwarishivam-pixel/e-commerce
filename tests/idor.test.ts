import { describe, expect, it } from "vitest"
import { canReadOrder, getOrderForUser } from "@/src/modules/orders/services/orders"

describe("order ownership", () => {
  it("keeps order reads behind the ownership helper", () => {
    expect(typeof getOrderForUser).toBe("function")
    expect(canReadOrder("user-a", "user-b", "CUSTOMER")).toBe(false)
  })
})
