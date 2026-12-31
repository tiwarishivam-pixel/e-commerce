import { describe, expect, it } from "vitest"
import { assertSameOrigin, securityHeaders } from "@/src/server/security"

describe("security", () => {
  it("sets baseline headers", () => {
    expect(securityHeaders["X-Frame-Options"]).toBe("DENY")
    expect(securityHeaders["Content-Security-Policy"]).toContain("default-src 'self'")
  })

  it("rejects mismatched origins", () => {
    const req = new Request("http://localhost:3000/api/register", {
      method: "POST",
      headers: { origin: "https://evil.example", host: "localhost:3000" },
    })
    expect(() => assertSameOrigin(req)).toThrow("CSRF_ORIGIN_MISMATCH")
  })
})
