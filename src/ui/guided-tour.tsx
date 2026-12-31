"use client"

import { useState, useSyncExternalStore } from "react"
import { Button } from "@/src/ui/button"

const steps = [
  "Search the catalog from the blue header, or press Ctrl+K.",
  "Open a product to see MRP, discount, Buy Box, and AI review summary.",
  "Use the shopping assistant to find and compare items.",
  "Checkout with sandbox UPI, card, or COD. No payment keys needed.",
]

function subscribe(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange)
  return () => window.removeEventListener("storage", onStoreChange)
}

function tourDone() {
  return localStorage.getItem("nivaan-tour-done") === "1"
}

export function GuidedTour() {
  const done = useSyncExternalStore(subscribe, tourDone, () => true)
  const [step, setStep] = useState(0)
  const [closed, setClosed] = useState(false)

  if (done || closed) return null

  return (
    <div className="fixed bottom-4 right-4 z-[70] w-80 rounded-[8px] bg-[var(--nv-card)] p-4 shadow-xl">
      <p className="text-xs text-[var(--nv-muted)]">
        Tour {step + 1} / {steps.length}
      </p>
      <p className="mt-1 text-sm">{steps[step]}</p>
      <div className="mt-3 flex gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            localStorage.setItem("nivaan-tour-done", "1")
            setClosed(true)
          }}
        >
          Skip
        </Button>
        <Button
          type="button"
          onClick={() => {
            if (step >= steps.length - 1) {
              localStorage.setItem("nivaan-tour-done", "1")
              setClosed(true)
            } else {
              setStep(step + 1)
            }
          }}
        >
          Next
        </Button>
      </div>
    </div>
  )
}
