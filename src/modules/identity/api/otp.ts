import { prisma } from "@/src/server/db"
import { jsonError, jsonOk, getRequestId } from "@/src/server/http"
import { otpRequestSchema, otpVerifySchema } from "@/src/modules/identity/validation/auth"
import { sendSandboxEmail } from "@/src/modules/identity/services/mailbox"
import { rateLimit } from "@/src/server/rate-limit"
import { assertSameOrigin } from "@/src/server/security"

const otpStore = new Map<string, { code: string; expiresAt: number }>()

export async function otpRequestHandler(req: Request) {
  const requestId = getRequestId(req)
  try {
    assertSameOrigin(req)
    const parsed = otpRequestSchema.safeParse(await req.json())
    if (!parsed.success) return jsonError("VALIDATION_ERROR", "Invalid phone", 400, requestId)
    const limited = await rateLimit(`otp:${parsed.data.phone}`, 5, 300)
    if (!limited.ok) return jsonError("RATE_LIMITED", "Too many OTP requests", 429, requestId)
    const code = String(Math.floor(100000 + Math.random() * 900000))
    otpStore.set(parsed.data.phone, { code, expiresAt: Date.now() + 5 * 60 * 1000 })
    await sendSandboxEmail(
      `${parsed.data.phone}@otp.nivaan.local`,
      "Your Nivaan OTP",
      `OTP for ${parsed.data.phone}: ${code}`,
    )
    return jsonOk({ sent: true, sandbox: !process.env.SMS_PROVIDER }, { requestId })
  } catch {
    return jsonError("INTERNAL", "Could not send OTP", 500, requestId)
  }
}

export async function otpVerifyHandler(req: Request) {
  const requestId = getRequestId(req)
  try {
    assertSameOrigin(req)
    const parsed = otpVerifySchema.safeParse(await req.json())
    if (!parsed.success) return jsonError("VALIDATION_ERROR", "Invalid OTP payload", 400, requestId)
    const row = otpStore.get(parsed.data.phone)
    if (!row || row.expiresAt < Date.now() || row.code !== parsed.data.code) {
      return jsonError("INVALID_OTP", "OTP is invalid or expired", 400, requestId)
    }
    otpStore.delete(parsed.data.phone)
    const email = `${parsed.data.phone}@phone.nivaan.local`
    const user = await prisma.user.upsert({
      where: { phone: parsed.data.phone },
      update: { phoneVerifiedAt: new Date() },
      create: {
        phone: parsed.data.phone,
        email,
        name: `Shopper ${parsed.data.phone.slice(-4)}`,
        phoneVerifiedAt: new Date(),
      },
    })
    return jsonOk({ userId: user.id, email: user.email }, { requestId })
  } catch {
    return jsonError("INTERNAL", "Could not verify OTP", 500, requestId)
  }
}
