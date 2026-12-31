"use client"

import { useState } from "react"
import { Button } from "@/src/ui/button"

export function SellerAiTools() {
  const [result, setResult] = useState("")

  async function onFile(file: File) {
    const res = await fetch("/api/ai/listing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ filename: file.name }),
    })
    const data = await res.json()
    setResult(`${data.data.title} · ${data.data.categorySlug}`)
  }

  return (
    <div className="rounded-[8px] bg-[var(--nv-card)] p-4">
      <h2 className="mb-2 font-semibold">AI listing tools</h2>
      <input
        type="file"
        accept="image/*"
        onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
      />
      <p className="mt-2 text-sm text-[var(--nv-muted)]">
        Pricing suggestion: keep 18–28% off MRP for this category.
      </p>
      <p className="text-sm text-[var(--nv-muted)]">
        Demand forecast: mobiles and fashion lead this week.
      </p>
      {result && <p className="mt-2 text-sm">{result}</p>}
      <Button className="mt-3" type="button">
        Save draft listing
      </Button>
    </div>
  )
}
