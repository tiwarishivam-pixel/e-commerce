import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/src/modules/identity/services/auth-options"
import { prisma } from "@/src/server/db"
import { formatInr } from "@/src/server/money"

export default async function AdminPage() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "ADMIN") redirect("/login")
  const [products, orders, users, sellers, reviews, revenue, recentOrders] = await Promise.all([
    prisma.product.count(),
    prisma.order.count(),
    prisma.user.count(),
    prisma.seller.count(),
    prisma.review.count(),
    prisma.order.aggregate({ _sum: { totalPaise: true } }),
    prisma.order.findMany({ take: 8, orderBy: { createdAt: "desc" } }),
  ])
  return (
    <div className="mx-auto max-w-[1200px] px-3 py-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Admin analytics</h1>
        <a href="/admin/import" className="text-sm text-[var(--nv-blue)]">
          Import catalog JSON
        </a>
      </div>
      <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-6">
        {[
          ["Products", products],
          ["Orders", orders],
          ["Users", users],
          ["Sellers", sellers],
          ["Reviews", reviews],
          ["GMV", formatInr(revenue._sum.totalPaise ?? 0)],
        ].map(([label, value]) => (
          <div key={String(label)} className="rounded-[8px] bg-[var(--nv-card)] p-4">
            <p className="text-sm text-[var(--nv-muted)]">{label}</p>
            <p className="text-2xl font-bold">{value}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 rounded-[8px] bg-[var(--nv-card)] p-4">
        <h2 className="mb-2 font-semibold">Recent orders</h2>
        {recentOrders.map((order) => (
          <p key={order.id} className="border-b border-[var(--nv-line)] py-2 text-sm">
            {order.id.slice(-8).toUpperCase()} · {order.status} · {formatInr(order.totalPaise)}
          </p>
        ))}
      </div>
      <div className="mt-4 rounded-[8px] bg-[var(--nv-card)] p-4">
        <h2 className="mb-2 font-semibold">Live sales map</h2>
        <div className="grid h-56 place-items-center rounded-[8px] bg-[var(--nv-page)] text-sm text-[var(--nv-muted)]">
          Demo map: Bengaluru, Mumbai, Delhi, Hyderabad order pulses
        </div>
      </div>
    </div>
  )
}
