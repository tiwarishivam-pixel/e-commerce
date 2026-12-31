"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { formatInr } from "@/src/server/money"

type Line = {
  id: string
  variantId: string
  quantity: number
  title: string
  slug: string
  image: string | null
  pricePaise: number
}

export function CartLines({ lines }: { lines: Line[] }) {
  const router = useRouter()

  async function setQty(variantId: string, quantity: number) {
    await fetch("/api/cart", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ variantId, quantity }),
    })
    router.refresh()
  }

  if (!lines.length) {
    return <p className="text-sm text-[var(--nv-muted)]">Your cart is empty.</p>
  }

  return (
    <div>
      {lines.map((line) => (
        <div key={line.id} className="flex gap-3 border-b border-[var(--nv-line)] py-3">
          {line.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={line.image} alt="" className="h-20 w-20 object-contain" />
          )}
          <div className="min-w-0 flex-1">
            <Link href={`/p/${line.slug}`} className="font-medium">
              {line.title}
            </Link>
            <p className="text-sm text-[var(--nv-muted)]">{formatInr(line.pricePaise)}</p>
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                aria-label={`Decrease quantity of ${line.title}`}
                className="h-8 w-8 rounded-[4px] border border-[var(--nv-line)]"
                onClick={() => setQty(line.variantId, line.quantity - 1)}
              >
                −
              </button>
              <span className="text-sm">Qty {line.quantity}</span>
              <button
                type="button"
                aria-label={`Increase quantity of ${line.title}`}
                className="h-8 w-8 rounded-[4px] border border-[var(--nv-line)]"
                onClick={() => setQty(line.variantId, line.quantity + 1)}
              >
                +
              </button>
              <button
                type="button"
                className="text-sm text-[var(--nv-blue)]"
                onClick={() => setQty(line.variantId, 0)}
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
