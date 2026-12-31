export default function RewardsPage() {
  return (
    <div className="mx-auto max-w-3xl px-3 py-6">
      <h1 className="text-2xl font-semibold">Nivaan rewards</h1>
      <p className="mt-2 text-sm text-[var(--nv-muted)]">
        Demo streak: shop 3 days in a row to unlock a ₹100 sandbox coupon.
      </p>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {["Day 1 · Browse", "Day 2 · Wishlist", "Day 3 · Order"].map((label) => (
          <div key={label} className="rounded-[8px] bg-[var(--nv-card)] p-4 text-sm font-medium">
            {label}
          </div>
        ))}
      </div>
    </div>
  )
}
