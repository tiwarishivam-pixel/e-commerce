"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/src/ui/button"

export function OrderActions({ orderId, canCancel }: { orderId: string; canCancel: boolean }) {
  const router = useRouter()
  return (
    <div className="mt-4 flex gap-2">
      <a
        href={`/api/orders/${orderId}/invoice`}
        className="inline-flex h-10 items-center rounded-[4px] border border-[var(--nv-line)] px-4 text-sm"
      >
        Download invoice
      </a>
      <Button
        type="button"
        variant="cart"
        onClick={async () => {
          await fetch(`/api/orders/${orderId}/reorder`, { method: "POST" })
          router.push("/cart")
        }}
      >
        Reorder
      </Button>
      {canCancel && (
        <Button
          type="button"
          variant="outline"
          onClick={async () => {
            await fetch(`/api/orders/${orderId}/cancel`, { method: "POST" })
            router.refresh()
          }}
        >
          Cancel order
        </Button>
      )}
    </div>
  )
}
