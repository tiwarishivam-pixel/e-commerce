import { getServerSession } from "next-auth"
import { notFound, redirect } from "next/navigation"
import { authOptions } from "@/src/modules/identity/services/auth-options"
import { getOrderForUser } from "@/src/modules/orders/services/orders"
import { formatInr } from "@/src/server/money"
import { OrderActions } from "@/src/modules/orders/ui/order-actions"
import { ReturnForm } from "@/src/modules/orders/ui/return-form"

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session) redirect("/login")
  const { id } = await params
  const order = await getOrderForUser(id, session.user.id, session.user.role)
  if (!order) notFound()
  return (
    <div className="mx-auto max-w-3xl px-3 py-6">
      <h1 className="text-xl font-semibold">Order #{order.id.slice(-8).toUpperCase()}</h1>
      <p className="text-sm text-[var(--nv-muted)]">{order.status}</p>
      <a href={`/orders/${order.id}/track`} className="text-sm text-[var(--nv-blue)]">
        Track shipment
      </a>
      <ol className="my-4 space-y-2">
        {order.events.map((event) => (
          <li key={event.id} className="rounded-[4px] bg-[var(--nv-card)] p-3 text-sm">
            {event.message}
          </li>
        ))}
      </ol>
      {order.items.map((item) => (
        <p key={item.id} className="text-sm">
          {item.title} × {item.quantity} · {formatInr(item.pricePaise)}
        </p>
      ))}
      <p className="mt-4 font-semibold">Total {formatInr(order.totalPaise)}</p>
      <OrderActions
        orderId={order.id}
        canCancel={["PENDING_PAYMENT", "CONFIRMED", "PACKED"].includes(order.status)}
      />
      {order.status === "DELIVERED" && <ReturnForm orderId={order.id} />}
    </div>
  )
}
