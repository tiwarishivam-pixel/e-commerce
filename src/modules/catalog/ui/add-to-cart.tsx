"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/src/ui/button"

export function AddToCart({ variantId }: { variantId: string }) {
  const router = useRouter()
  const [msg, setMsg] = useState("")

  async function add(buyNow = false) {
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ variantId, quantity: 1 }),
    })
    if (res.status === 401) {
      router.push("/login")
      return
    }
    if (!res.ok) {
      setMsg("Could not add to cart")
      return
    }
    if (buyNow) router.push("/checkout")
    else setMsg("Added to cart")
  }

  return (
    <div className="space-y-2">
      <Button variant="cart" className="w-full" onClick={() => add(false)}>
        Add to Cart
      </Button>
      <Button variant="buy" className="w-full" onClick={() => add(true)}>
        Buy Now
      </Button>
      {msg && <p className="text-xs text-[var(--nv-green)]">{msg}</p>}
    </div>
  )
}
