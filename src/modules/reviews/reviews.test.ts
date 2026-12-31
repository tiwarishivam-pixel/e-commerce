import { describe, expect, it } from "vitest"
import { createReview } from "@/src/modules/reviews/services/reviews"

describe("reviews", () => {
  it("exports review creation", () => {
    expect(typeof createReview).toBe("function")
  })
})
