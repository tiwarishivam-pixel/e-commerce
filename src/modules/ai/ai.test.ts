import { describe, expect, it } from "vitest"
import { getAiProvider } from "@/src/modules/ai/provider"

describe("ai provider", () => {
  it("returns a deterministic mock summary", async () => {
    const result = await getAiProvider().summarizeReviews(["Great battery"])
    expect(result.pros.length).toBeGreaterThan(0)
    expect(result.summary).toContain("value")
  })
})
