import { describe, expect, it } from "vitest"
import { hashPassword, verifyPassword } from "@/src/modules/identity/services/password"
import { registerSchema } from "@/src/modules/identity/validation/auth"
import { hashToken } from "@/src/modules/identity/services/tokens"
import { discountPercent, formatInr } from "@/src/server/money"

describe("identity", () => {
  it("hashes passwords with argon2id and verifies them", async () => {
    const hash = await hashPassword("Market#2026")
    expect(hash.startsWith("$argon2id$")).toBe(true)
    expect(await verifyPassword(hash, "Market#2026")).toBe(true)
    expect(await verifyPassword(hash, "wrong-password")).toBe(false)
  })

  it("rejects weak registration passwords", () => {
    const result = registerSchema.safeParse({
      name: "Asha",
      email: "asha@example.com",
      password: "password",
    })
    expect(result.success).toBe(false)
  })

  it("hashes tokens so raw values are not stored", () => {
    expect(hashToken("abc")).toHaveLength(64)
    expect(hashToken("abc")).not.toBe("abc")
  })
})

describe("money", () => {
  it("formats INR and discount percent", () => {
    expect(formatInr(199900)).toContain("1,999")
    expect(discountPercent(200000, 150000)).toBe(25)
  })
})
