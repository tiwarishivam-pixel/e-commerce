"use client"

import { FormEvent, useState } from "react"
import { Button } from "@/src/ui/button"

export function ImportForm() {
  const [report, setReport] = useState("")

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const file = (e.currentTarget.elements.namedItem("file") as HTMLInputElement).files?.[0]
    if (!file) return
    const text = await file.text()
    const res = await fetch("/api/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: text,
    })
    const data = await res.json()
    setReport(JSON.stringify(data.data ?? data.error, null, 2))
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-[8px] bg-[var(--nv-card)] p-4">
      <label className="block text-sm font-medium" htmlFor="catalog-file">
        Catalog JSON file
      </label>
      <input id="catalog-file" name="file" type="file" accept="application/json" required />
      <Button type="submit">Import JSON</Button>
      {report && (
        <pre className="overflow-auto rounded-[4px] bg-[var(--nv-page)] p-3 text-xs">{report}</pre>
      )}
    </form>
  )
}
