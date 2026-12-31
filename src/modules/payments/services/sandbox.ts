import { createHmac, timingSafeEqual } from "node:crypto"

export function sandboxWebhookSecret() {
  return process.env.PAYMENT_WEBHOOK_SECRET ?? "nivaan-sandbox-webhook"
}

export function signSandboxPayload(payload: string) {
  return createHmac("sha256", sandboxWebhookSecret()).update(payload).digest("hex")
}

export function verifySandboxSignature(payload: string, signature: string) {
  const expected = signSandboxPayload(payload)
  const a = Buffer.from(expected)
  const b = Buffer.from(signature)
  return a.length === b.length && timingSafeEqual(a, b)
}

export async function captureSandboxPayment(method: string) {
  if (method === "COD")
    return { status: "PENDING_COLLECTION" as const, providerRef: `cod_${Date.now()}` }
  return { status: "CAPTURED" as const, providerRef: `sbx_${Date.now()}` }
}
