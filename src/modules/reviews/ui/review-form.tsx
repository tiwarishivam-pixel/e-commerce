"use client"

import { FormEvent, useState } from "react"
import { Button } from "@/src/ui/button"
import { Input } from "@/src/ui/input"

export function ReviewForm({ productId }: { productId: string }) {
  const [msg, setMsg] = useState("")
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId,
        rating: Number(form.get("rating")),
        title: form.get("title"),
        body: form.get("body"),
      }),
    })
    const data = await res.json()
    setMsg(res.ok ? "Review published" : (data.error?.message ?? "Login to review"))
  }
  return (
    <form onSubmit={onSubmit} className="mt-4 space-y-2">
      <Input name="rating" type="number" min={1} max={5} defaultValue={5} />
      <Input name="title" placeholder="Review title" required />
      <Input name="body" placeholder="What did you think?" required />
      <Button type="submit">Submit review</Button>
      {msg && <p className="text-xs">{msg}</p>}
    </form>
  )
}
