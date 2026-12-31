"use client"

import { FormEvent, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/src/ui/button"
import { Input } from "@/src/ui/input"

export default function CheckoutPage() {
  const router = useRouter()
  const [error, setError] = useState("")

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const res = await fetch("/api/checkout/place", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": crypto.randomUUID(),
      },
      body: JSON.stringify({
        paymentMethod: form.get("paymentMethod"),
        couponCode: form.get("couponCode") || undefined,
        slot: form.get("slot"),
        address: {
          name: form.get("name"),
          phone: form.get("phone"),
          line1: form.get("line1"),
          city: form.get("city"),
          state: form.get("state"),
          pincode: form.get("pincode"),
        },
      }),
    })
    const data = await res.json()
    if (!res.ok) {
      setError(data.error?.message ?? "Checkout failed")
      return
    }
    router.push(`/orders/${data.data.id}`)
  }

  return (
    <div className="mx-auto max-w-xl px-3 py-6">
      <h1 className="mb-4 text-xl font-semibold">Checkout</h1>
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
      <form onSubmit={onSubmit} className="space-y-3 rounded-[4px] bg-[var(--nv-card)] p-4">
        <Input name="name" placeholder="Full name" required />
        <Input name="phone" placeholder="Mobile" required />
        <Input name="line1" placeholder="Address" required />
        <Input name="city" placeholder="City" required />
        <Input name="state" placeholder="State" required />
        <Input name="pincode" placeholder="Pincode" required />
        <Input name="couponCode" placeholder="Coupon (optional)" />
        <select
          name="slot"
          className="h-10 w-full rounded-[2px] border border-[var(--nv-line)] px-3"
        >
          <option>Standard delivery</option>
          <option>Tomorrow morning</option>
          <option>Tomorrow evening</option>
        </select>
        <select
          name="paymentMethod"
          className="h-10 w-full rounded-[2px] border border-[var(--nv-line)] px-3"
        >
          <option value="UPI">UPI (sandbox)</option>
          <option value="CARD">Card (sandbox)</option>
          <option value="NETBANKING">Netbanking (sandbox)</option>
          <option value="COD">Cash on delivery</option>
        </select>
        <Button type="submit" variant="buy" className="w-full">
          Pay and place order
        </Button>
      </form>
    </div>
  )
}
