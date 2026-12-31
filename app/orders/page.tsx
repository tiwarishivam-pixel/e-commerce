import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { authOptions } from "@/src/modules/identity/services/auth-options"
import { listOrders } from "@/src/modules/orders/services/orders"
import { formatInr } from "@/src/server/money"

export default async function OrdersPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect("/login")
  const orders = await listOrders(session.user.id, session.user.role)
  return (
    <div className="mx-auto max-w-3xl px-3 py-6">
      <h1 className="mb-4 text-xl font-semibold">Your orders</h1>
      <div className="space-y-3">
        {orders.map((order) => (
          <Link
            key={order.id}
            href={`/orders/${order.id}`}
            className="block rounded-[4px] bg-[var(--nv-card)] p-4"
          >
            <p className="font-medium">#{order.id.slice(-8).toUpperCase()}</p>
            <p className="text-sm text-[var(--nv-muted)]">
              {order.status} · {formatInr(order.totalPaise)}
            </p>
          </Link>
        ))}
      </div>
    </div>
  )
}
