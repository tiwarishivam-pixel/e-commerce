"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/src/ui/button"

export function WishlistButton({ variantId }: { variantId: string }) {
  const router = useRouter()
  const [label, setLabel] = useState("Wishlist")

  return (
    <Button
      type="button"
      variant="outline"
      className="mt-2 w-full"
      onClick={async () => {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ variantId }),
        })
        if (res.status === 401) {
          router.push("/login")
          return
        }
        const data = await res.json()
        setLabel(data.data?.saved ? "Saved" : "Wishlist")
      }}
    >
      {label}
    </Button>
  )
}
