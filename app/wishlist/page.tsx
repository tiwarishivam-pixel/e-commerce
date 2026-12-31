import Link from "next/link"

export default function WishlistPage() {
  return (
    <div className="mx-auto max-w-3xl px-3 py-6">
      <h1 className="text-2xl font-semibold">Wishlist and gift registry</h1>
      <p className="mt-2 text-sm text-[var(--nv-muted)]">
        Save items while you browse. Share this demo registry link with friends.
      </p>
      <p className="mt-4 rounded-[4px] bg-[var(--nv-card)] p-4 text-sm">
        Share link: <span className="font-mono">/wishlist?share=demo</span>
      </p>
      <Link href="/search" className="mt-4 inline-block text-[var(--nv-blue)]">
        Find products to add
      </Link>
    </div>
  )
}
