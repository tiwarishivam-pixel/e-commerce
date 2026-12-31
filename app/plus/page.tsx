"use client"

import { useState } from "react"
import { Button } from "@/src/ui/button"
import { Input } from "@/src/ui/input"

export default function PlusPage() {
  const [msg, setMsg] = useState("")
  return (
    <div className="mx-auto max-w-lg px-3 py-6">
      <h1 className="text-2xl font-semibold">Nivaan Plus</h1>
      <p className="mt-2 text-sm text-[var(--nv-muted)]">
        Demo membership: free faster delivery and bonus points. Sandbox billing only.
      </p>
      <Button
        className="mt-4"
        onClick={async () => {
          const res = await fetch("/api/loyalty/plus", { method: "POST" })
          setMsg(res.ok ? "Plus activated for 30 days" : "Login required")
        }}
      >
        Activate Plus
      </Button>
      <form
        className="mt-6 space-y-2"
        onSubmit={async (e) => {
          e.preventDefault()
          const code = String(new FormData(e.currentTarget).get("code") || "")
          const res = await fetch("/api/loyalty/gift-card", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "redeem", code }),
          })
          setMsg(res.ok ? "Gift card redeemed as points" : "Invalid gift card")
        }}
      >
        <Input name="code" placeholder="Gift card code" />
        <Button type="submit" variant="outline">
          Redeem gift card
        </Button>
      </form>
      <Button
        className="mt-3"
        variant="outline"
        onClick={async () => {
          const res = await fetch("/api/loyalty/gift-card", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "issue" }),
          })
          const data = await res.json()
          setMsg(data.data?.code ? `Demo gift card: ${data.data.code}` : "Login required")
        }}
      >
        Issue demo ₹500 gift card
      </Button>
      {msg && <p className="mt-3 text-sm">{msg}</p>}
    </div>
  )
}
