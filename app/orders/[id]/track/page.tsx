import { getServerSession } from "next-auth"
import { notFound, redirect } from "next/navigation"
import { authOptions } from "@/src/modules/identity/services/auth-options"
import { getOrderForUser } from "@/src/modules/orders/services/orders"

export default async function TrackPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session) redirect("/login")
  const { id } = await params
  const order = await getOrderForUser(id, session.user.id, session.user.role)
  if (!order) notFound()
  return (
    <div className="mx-auto max-w-3xl px-3 py-6">
      <h1 className="text-2xl font-semibold">Live tracking</h1>
      <p className="text-sm text-[var(--nv-muted)]">
        {order.courier} · {order.awb}
      </p>
      <div className="relative mt-4 h-64 rounded-[8px] bg-[var(--nv-page)]">
        <div className="absolute left-[18%] top-[60%] h-3 w-3 rounded-full bg-[var(--nv-blue)]" />
        <div className="absolute left-[48%] top-[42%] h-3 w-3 rounded-full bg-[var(--nv-buy)]" />
        <div className="absolute left-[76%] top-[28%] h-3 w-3 rounded-full bg-[var(--nv-green)]" />
        <p className="absolute bottom-3 left-3 text-xs">Warehouse → hub → your pincode</p>
      </div>
    </div>
  )
}
