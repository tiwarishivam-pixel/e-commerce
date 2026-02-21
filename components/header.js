"use client"

import Link from "next/link"
import { useCartStore } from "@/store/cart"
import { ShoppingCart, User } from "lucide-react"
import { useSession, signOut } from "next-auth/react"
import { useState, useEffect } from "react"

export default function Navbar() {
  const { data: session } = useSession()
  const totalItems = useCartStore((s) => s.getTotalItems())
  const [menuOpen, setMenuOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  // Wait until client is mounted before showing cart count
  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <header className="border-b bg-white sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="text-xl font-bold">
          🛍️ MyStore
        </Link>

        {/* Nav Links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link href="/" className="hover:text-gray-600">Home</Link>
          <Link href="/products" className="hover:text-gray-600">Products</Link>
          <Link href="/categories" className="hover:text-gray-600">Categories</Link>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-4">
          <Link href="/cart" className="relative">
            <ShoppingCart size={22} />
            {/* Only render badge after client mount to avoid hydration mismatch */}
            {mounted && totalItems > 0 && (
              <span className="absolute -top-2 -right-2 bg-black text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </Link>

          {session ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 text-sm font-medium"
              >
                <User size={22} />
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white border rounded-lg shadow-lg z-50">
                  <Link
                    href="/orders"
                    className="block px-4 py-2 text-sm hover:bg-gray-50"
                    onClick={() => setMenuOpen(false)}
                  >
                    My Orders
                  </Link>
                  {session.user.role === "ADMIN" && (
                    <Link
                      href="/admin"
                      className="block px-4 py-2 text-sm hover:bg-gray-50"
                      onClick={() => setMenuOpen(false)}
                    >
                      Admin Panel
                    </Link>
                  )}
                  <button
                    onClick={() => signOut({ callbackUrl: "/" })}
                    className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-50"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/login" className="text-sm font-medium hover:text-gray-600">
              Login
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}