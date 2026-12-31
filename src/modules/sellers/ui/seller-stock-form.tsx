"use client"

import { FormEvent, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/src/ui/button"
import { Input } from "@/src/ui/input"

export function SellerStockForm({ variantId, stock }: { variantId: string; stock: number }) {
  const router = useRouter()
  const [msg, setMsg] = useState("")

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const next = Number(new FormData(e.currentTarget).get("stock"))
    const res = await fetch("/api/seller/stock", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ variantId, stock: next }),
    })
    setMsg(res.ok ? "Stock updated" : "Could not update stock")
    if (res.ok) router.refresh()
  }

  return (
    <form onSubmit={onSubmit} className="mt-2 flex items-center gap-2">
      <Input name="stock" type="number" min={0} defaultValue={stock} className="w-24" />
      <Button type="submit" variant="outline">
        Update stock
      </Button>
      {msg && <span className="text-xs text-[var(--nv-muted)]">{msg}</span>}
    </form>
  )
}
