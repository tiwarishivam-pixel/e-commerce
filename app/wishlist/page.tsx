import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { authOptions } from "@/src/modules/identity/services/auth-options"
import { listWishlist } from "@/src/modules/cart/services/saved"
import { formatInr } from "@/src/server/money"

export default async function WishlistPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect("/login")
  const items = await listWishlist(session.user.id)
  return (
    <div className="mx-auto max-w-3xl px-3 py-6">
      <h1 className="text-2xl font-semibold">Wishlist and gift registry</h1>
      <p className="mt-2 text-sm text-[var(--nv-muted)]">Share link: /wishlist?share=demo</p>
      <div className="mt-4 space-y-3">
        {items.map((item) => (
          <Link
            key={item.id}
            href={`/p/${item.variant.product.slug}`}
            className="block rounded-[4px] bg-[var(--nv-card)] p-4"
          >
            <p className="font-medium">{item.variant.product.title}</p>
            <p className="text-sm">{formatInr(item.variant.pricePaise)}</p>
            {item.variant.pricePaise < item.variant.mrpPaise && (
              <p className="text-xs text-[var(--nv-green)]">Price drop alert: below MRP</p>
            )}
          </Link>
        ))}
        {items.length === 0 && (
          <p className="text-sm text-[var(--nv-muted)]">No saved items yet.</p>
        )}
      </div>
    </div>
  )
}
