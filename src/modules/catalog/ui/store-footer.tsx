import Link from "next/link"

export function StoreFooter() {
  return (
    <footer className="mt-10 bg-[var(--nv-footer)] text-sm text-white/80">
      <div className="mx-auto grid max-w-[1500px] gap-8 px-4 py-10 md:grid-cols-4">
        <div>
          <p className="mb-3 font-semibold text-white">About</p>
          <Link href="/help" className="block py-1">
            Help centre
          </Link>
          <Link href="/plus" className="block py-1">
            Nivaan Plus
          </Link>
          <Link href="/subscriptions" className="block py-1">
            Subscriptions
          </Link>
          <Link href="/notifications" className="block py-1">
            Notifications
          </Link>
        </div>
        <div>
          <p className="mb-3 font-semibold text-white">Sell</p>
          <Link href="/seller" className="block py-1">
            Become a seller
          </Link>
        </div>
        <div>
          <p className="mb-3 font-semibold text-white">Account</p>
          <Link href="/orders" className="block py-1">
            Your orders
          </Link>
          <Link href="/account" className="block py-1">
            Profile
          </Link>
        </div>
        <div>
          <p className="mb-3 font-semibold text-white">Payments</p>
          <p>UPI · Cards · Netbanking · COD</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs">
        © {new Date().getFullYear()} Nivaan
      </div>
    </footer>
  )
}
