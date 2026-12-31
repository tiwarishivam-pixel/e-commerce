import { prisma } from "@/src/server/db"
import { verifySandboxSignature } from "@/src/modules/payments/services/sandbox"
import { getRequestId, jsonError, jsonOk } from "@/src/server/http"

export async function POST(req: Request) {
  const requestId = getRequestId(req)
  const payload = await req.text()
  const signature = req.headers.get("x-nivaan-signature") ?? ""
  if (!verifySandboxSignature(payload, signature)) {
    return jsonError("BAD_SIGNATURE", "Invalid webhook signature", 401, requestId)
  }
  const event = JSON.parse(payload) as { id: string; paymentId: string; status: string }
  const existing = await prisma.payment.findUnique({ where: { id: event.paymentId } })
  if (!existing) return jsonError("NOT_FOUND", "Payment not found", 404, requestId)
  if (existing.status === "CAPTURED") {
    return jsonOk({ duplicate: true }, { requestId })
  }
  await prisma.payment.update({
    where: { id: event.paymentId },
    data: { status: "CAPTURED", rawWebhook: event },
  })
  return jsonOk({ captured: true }, { requestId })
}
