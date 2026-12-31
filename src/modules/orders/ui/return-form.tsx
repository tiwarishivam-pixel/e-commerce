"use client"

import { useState } from "react"
import { Button } from "@/src/ui/button"
import { Input } from "@/src/ui/input"

export function ReturnForm({ orderId }: { orderId: string }) {
  const [msg, setMsg] = useState("")
  return (
    <form
      className="mt-4 space-y-2"
      onSubmit={async (e) => {
        e.preventDefault()
        const reason = String(new FormData(e.currentTarget).get("reason") || "")
        const res = await fetch("/api/returns", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId, reason, type: "RETURN" }),
        })
        setMsg(res.ok ? "Return requested" : "Return is available after delivery")
      }}
    >
      <Input name="reason" placeholder="Reason for return" required />
      <Button type="submit" variant="outline">
        Request return
      </Button>
      {msg && <p className="text-xs">{msg}</p>}
    </form>
  )
}
