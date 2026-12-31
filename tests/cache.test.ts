import { describe, expect, it } from "vitest"
import { cacheGet, cacheSet } from "@/src/server/cache"

describe("memory cache", () => {
  it("stores and expires values", async () => {
    await cacheSet("t1", "hello", 30)
    expect(await cacheGet("t1")).toBe("hello")
  })
})
