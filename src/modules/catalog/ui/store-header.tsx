"use client"

import Link from "next/link"
import { useSession, signOut } from "next-auth/react"
import { Logo } from "@/src/ui/logo"
import { ThemeToggle } from "@/src/ui/providers"
import { FormEvent, useState } from "react"
import { useRouter } from "next/navigation"
import { strings } from "@/src/ui/strings"

const categories = [
  "Mobiles",
  "Electronics",
  "Fashion",
  "Home",
  "Appliances",
  "Beauty",
  "Grocery",
  "Books",
  "Toys",
  "Sports",
]

export function StoreHeader() {
  const { data: session } = useSession()
  const router = useRouter()
  const [q, setQ] = useState("")

  function onSearch(e: FormEvent) {
    e.preventDefault()
    router.push(`/search?q=${encodeURIComponent(q)}`)
  }

  return (
    <header className="sticky top-0 z-50 bg-[var(--nv-blue)] text-white">
      <div className="mx-auto flex max-w-[1500px] items-center gap-3 px-3 py-2">
        <Logo />
        <form onSubmit={onSearch} className="flex min-w-0 flex-1">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={strings.searchPlaceholder}
            aria-label={strings.searchPlaceholder}
            className="h-9 w-full rounded-l-[2px] bg-white px-3 text-sm text-[var(--nv-ink)] outline-none focus:ring-2 focus:ring-[var(--nv-yellow)]"
          />
          <button
            type="submit"
            className="h-9 bg-[var(--nv-yellow)] px-4 text-sm font-semibold text-[var(--nv-ink)]"
          >
            {strings.search}
          </button>
        </form>
        <nav className="hidden items-center gap-4 text-sm md:flex">
          <ThemeToggle />
          <Link href="/assistant">Assistant</Link>
          <Link href="/live">Live</Link>
          <Link href="/seller">Seller</Link>
          {session ? (
            <>
              <Link href="/account">{session.user.name ?? "Account"}</Link>
              <Link href="/orders">Orders</Link>
              {session.user.role === "ADMIN" && <Link href="/admin">Admin</Link>}
              <button type="button" onClick={() => signOut({ callbackUrl: "/" })}>
                Logout
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-[2px] bg-white px-4 py-1 font-semibold text-[var(--nv-blue)]"
            >
              Login
            </Link>
          )}
          <Link href="/wishlist">Wishlist</Link>
          <Link href="/cart" className="font-semibold">
            Cart
          </Link>
        </nav>
      </div>
      <div className="border-t border-white/15 bg-[var(--nv-blue-dark)]">
        <div className="mx-auto flex max-w-[1500px] gap-4 overflow-x-auto px-3 py-1.5 text-[13px]">
          {categories.map((name) => (
            <Link
              key={name}
              href={`/c/${name.toLowerCase()}`}
              className="whitespace-nowrap hover:underline"
            >
              {name}
            </Link>
          ))}
        </div>
      </div>
    </header>
  )
}
