"use client"

import { FormEvent, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/src/ui/button"
import { Input } from "@/src/ui/input"

export function QuestionForm({ productId }: { productId: string }) {
  const router = useRouter()
  const [msg, setMsg] = useState("")

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const body = String(new FormData(e.currentTarget).get("body") || "")
    const res = await fetch("/api/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, body }),
    })
    setMsg(res.ok ? "Question posted" : "Login to ask a question")
    if (res.ok) {
      e.currentTarget.reset()
      router.refresh()
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-3 space-y-2">
      <Input name="body" placeholder="Ask a question about this product" required />
      <Button type="submit" variant="outline">
        Ask question
      </Button>
      {msg && <p className="text-xs">{msg}</p>}
    </form>
  )
}
