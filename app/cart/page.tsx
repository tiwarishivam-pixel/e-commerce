import { cookies } from "next/headers"
import { getServerSession } from "next-auth"
import Link from "next/link"
import { authOptions } from "@/src/modules/identity/services/auth-options"
import { getCart } from "@/src/modules/cart/services/cart"
import {
  GUEST_CART_COOKIE,
  hydrateGuestCart,
  parseGuestCart,
} from "@/src/modules/cart/services/guest-cart"
import { CartLines } from "@/src/modules/cart/ui/cart-lines"
import { formatInr } from "@/src/server/money"

export default async function CartPage() {
  const session = await getServerSession(authOptions)
  const jar = await cookies()
  const cart = session
    ? await getCart(session.user.id)
    : await hydrateGuestCart(parseGuestCart(jar.get(GUEST_CART_COOKIE)?.value))

  return (
    <div className="mx-auto grid max-w-[1500px] gap-4 px-3 py-4 lg:grid-cols-[1fr_320px]">
      <section className="rounded-[4px] bg-[var(--nv-card)] p-4">
        <h1 className="mb-4 text-xl font-semibold">My Cart ({cart.lines.length})</h1>
        {!session && (
          <p className="mb-3 text-sm text-[var(--nv-muted)]">
            Guest cart.{" "}
            <Link href="/login" className="text-[var(--nv-blue)]">
              Login
            </Link>{" "}
            to checkout. Your items merge into the account cart.
          </p>
        )}
        <CartLines lines={cart.lines} />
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
          href={session ? "/checkout" : "/login"}
          className="mt-4 flex h-10 items-center justify-center rounded-[4px] bg-[var(--nv-buy)] font-semibold text-white"
        >
          {session ? "Place order" : "Login to checkout"}
        </Link>
      </aside>
    </div>
  )
}
