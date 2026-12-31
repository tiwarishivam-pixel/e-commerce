"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/src/ui/button"

export default function VisualSearchPage() {
  const router = useRouter()
  const [label, setLabel] = useState("")

  function onFile(file: File) {
    const name = file.name.toLowerCase()
    const query = name.includes("shoe") ? "shoes" : name.includes("phone") ? "phone" : "earbuds"
    setLabel(query)
  }

  return (
    <div className="mx-auto max-w-lg px-3 py-6">
      <h1 className="text-2xl font-semibold">Visual search</h1>
      <p className="mt-2 text-sm text-[var(--nv-muted)]">
        Upload a photo. Demo mode reads the filename and searches the catalog.
      </p>
      <input
        className="mt-4"
        type="file"
        accept="image/*"
        onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
      />
      {label && (
        <Button className="mt-4" onClick={() => router.push(`/search?q=${label}`)}>
          Search for {label}
        </Button>
      )}
    </div>
  )
}
