import { describe, expect, it } from "vitest"
import { signSandboxPayload, verifySandboxSignature } from "@/src/modules/payments/services/sandbox"

describe("sandbox payments", () => {
  it("verifies webhook signatures and rejects tampering", () => {
    const payload = JSON.stringify({ id: "evt_1" })
    const signature = signSandboxPayload(payload)
    expect(verifySandboxSignature(payload, signature)).toBe(true)
    expect(verifySandboxSignature(payload, "00")).toBe(false)
  })
})
