"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

const links = [
  { href: "/", label: "Home" },
  { href: "/search", label: "Search" },
  { href: "/assistant", label: "Shopping assistant" },
  { href: "/compare", label: "Compare" },
  { href: "/live", label: "Live shopping" },
  { href: "/cart", label: "Cart" },
  { href: "/orders", label: "Orders" },
  { href: "/rewards", label: "Rewards" },
  { href: "/subscriptions", label: "Subscriptions" },
  { href: "/visual-search", label: "Visual search" },
]

export function CommandPalette() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState("")

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setOpen((value) => !value)
      }
      if (e.key === "Escape") setOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  if (!open) return null
  const filtered = links.filter((link) => link.label.toLowerCase().includes(q.toLowerCase()))

  return (
    <div className="fixed inset-0 z-[80] bg-black/40 p-4" onClick={() => setOpen(false)}>
      <div
        className="mx-auto mt-24 max-w-lg rounded-[8px] bg-[var(--nv-card)] p-3 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Jump to a page or search"
          className="mb-2 h-10 w-full rounded-[4px] border border-[var(--nv-line)] px-3"
        />
        {filtered.map((link) => (
          <button
            key={link.href}
            type="button"
            className="block w-full rounded-[4px] px-3 py-2 text-left text-sm hover:bg-[var(--nv-page)]"
            onClick={() => {
              setOpen(false)
              router.push(link.href)
            }}
          >
            {link.label}
          </button>
        ))}
        {q && (
          <button
            type="button"
            className="block w-full rounded-[4px] px-3 py-2 text-left text-sm text-[var(--nv-blue)]"
            onClick={() => {
              setOpen(false)
              router.push(`/search?q=${encodeURIComponent(q)}`)
            }}
          >
            Search catalog for “{q}”
          </button>
        )}
      </div>
    </div>
  )
}
