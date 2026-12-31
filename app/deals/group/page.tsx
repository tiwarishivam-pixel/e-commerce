"use client"

import { useState } from "react"
import { Button } from "@/src/ui/button"

export default function GroupDealPage() {
  const [unlocked, setUnlocked] = useState(false)
  return (
    <div className="mx-auto max-w-lg px-3 py-6">
      <h1 className="text-2xl font-semibold">Group buy</h1>
      <p className="mt-2 text-sm text-[var(--nv-muted)]">
        Share this deal. Demo unlocks an extra 8% off after one share.
      </p>
      <Button className="mt-4" onClick={() => setUnlocked(true)}>
        Share to unlock
      </Button>
      {unlocked && (
        <p className="mt-3 text-sm text-[var(--nv-green)]">
          Deal unlocked: extra 8% off at checkout.
        </p>
      )}
    </div>
  )
}
