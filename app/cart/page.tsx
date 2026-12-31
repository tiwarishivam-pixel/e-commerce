import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { authOptions } from "@/src/modules/identity/services/auth-options"
import { getCart } from "@/src/modules/cart/services/cart"
import { formatInr } from "@/src/server/money"

export default async function CartPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect("/login")
  const cart = await getCart(session.user.id)

  return (
    <div className="mx-auto grid max-w-[1500px] gap-4 px-3 py-4 lg:grid-cols-[1fr_320px]">
      <section className="rounded-[4px] bg-[var(--nv-card)] p-4">
        <h1 className="mb-4 text-xl font-semibold">My Cart ({cart.lines.length})</h1>
        {cart.lines.map((line) => (
          <div key={line.id} className="flex gap-3 border-b border-[var(--nv-line)] py-3">
            {line.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={line.image} alt="" className="h-20 w-20 object-contain" />
            )}
            <div>
              <Link href={`/p/${line.slug}`} className="font-medium">
                {line.title}
              </Link>
              <p className="text-sm text-[var(--nv-muted)]">
                Qty {line.quantity} · {formatInr(line.pricePaise)}
              </p>
            </div>
          </div>
        ))}
      </section>
      <aside className="h-fit rounded-[4px] bg-[var(--nv-card)] p-4">
        <h2 className="mb-3 font-semibold">Price details</h2>
        <p className="flex justify-between text-sm">
          <span>MRP</span>
          <span>{formatInr(cart.mrpPaise)}</span>
        </p>
        <p className="flex justify-between text-sm text-[var(--nv-green)]">
          <span>Discount</span>
          <span>-{formatInr(cart.discountPaise)}</span>
        </p>
        <p className="mt-2 flex justify-between font-semibold">
          <span>Total</span>
          <span>{formatInr(cart.pricePaise)}</span>
        </p>
        <Link
          href="/checkout"
          className="mt-4 flex h-10 items-center justify-center rounded-[4px] bg-[var(--nv-buy)] font-semibold text-white"
        >
          Place order
        </Link>
      </aside>
    </div>
  )
}
