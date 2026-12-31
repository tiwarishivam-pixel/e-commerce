"use client"

import { FormEvent, useState } from "react"
import Link from "next/link"
import { Button } from "@/src/ui/button"
import { Input } from "@/src/ui/input"
import { Price } from "@/src/ui/price"
import type { ProductCardModel } from "@/src/modules/catalog/types"

export default function AssistantPage() {
  const [messages, setMessages] = useState<Array<{ role: string; content: string }>>([
    {
      role: "assistant",
      content:
        "Hi, I am the Nivaan shopping assistant. Ask me to find, compare, or shortlist products.",
    },
  ])
  const [products, setProducts] = useState<ProductCardModel[]>([])

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const message = String(form.get("message") || "")
    setMessages((prev) => [...prev, { role: "user", content: message }])
    const res = await fetch("/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    })
    const data = await res.json()
    setMessages((prev) => [...prev, { role: "assistant", content: data.data.reply }])
    setProducts(data.data.products ?? [])
    e.currentTarget.reset()
  }

  return (
    <div className="mx-auto grid max-w-[1100px] gap-4 px-3 py-6 lg:grid-cols-[1fr_320px]">
      <section className="rounded-[8px] bg-[var(--nv-card)] p-4">
        <h1 className="mb-3 text-xl font-semibold">Shopping assistant</h1>
        <div className="mb-4 max-h-[420px] space-y-2 overflow-auto">
          {messages.map((msg, i) => (
            <p
              key={i}
              className={`rounded-[8px] px-3 py-2 text-sm ${msg.role === "user" ? "bg-[var(--nv-blue)] text-white" : "bg-[var(--nv-page)]"}`}
            >
              {msg.content}
            </p>
          ))}
        </div>
        <form onSubmit={onSubmit} className="flex gap-2">
          <Input name="message" placeholder="Find earbuds under ₹2000" required />
          <Button type="submit">Ask</Button>
        </form>
      </section>
      <aside className="space-y-2">
        {products.map((product) => (
          <Link
            key={product.id}
            href={`/p/${product.slug}`}
            className="block rounded-[4px] bg-[var(--nv-card)] p-3"
          >
            <p className="text-sm font-medium">{product.title}</p>
            <Price mrpPaise={product.mrpPaise} pricePaise={product.pricePaise} />
          </Link>
        ))}
      </aside>
    </div>
  )
}
