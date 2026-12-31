import { getServerSession } from "next-auth"
import { authOptions } from "@/src/modules/identity/services/auth-options"
import { getOrderForUser } from "@/src/modules/orders/services/orders"
import { buildInvoicePdf } from "@/src/modules/orders/services/invoice"

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session) return new Response("Unauthorized", { status: 401 })
  const { id } = await params
  const order = await getOrderForUser(id, session.user.id, session.user.role)
  if (!order) return new Response("Not found", { status: 404 })
  const bytes = await buildInvoicePdf(order)
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="nivaan-${order.id.slice(-8)}.pdf"`,
    },
  })
}
