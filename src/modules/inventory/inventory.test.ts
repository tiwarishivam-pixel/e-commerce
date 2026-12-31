import { describe, expect, it } from "vitest"
import { reserveStock } from "@/src/modules/inventory/services/reserve"

describe("inventory", () => {
  it("exports a reservation function", () => {
    expect(typeof reserveStock).toBe("function")
  })
})
