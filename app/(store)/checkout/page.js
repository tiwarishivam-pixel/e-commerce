"use client"

import { useState } from "react"
import { useCartStore } from "@/store/cart"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function CheckoutPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const { items, getTotalPrice, clearCart } = useCartStore()
  const [loading, setLoading] = useState(false)
  const [discountCode, setDiscountCode] = useState("")
  const [discountData, setDiscountData] = useState(null)
  const [discountError, setDiscountError] = useState("")
  const [address, setAddress] = useState({
    name: "",
    line1: "",
    city: "",
    state: "",
    pincode: "",
    phone: "",
  })

  const subtotal = getTotalPrice()
  const discountAmount = discountData?.discountAmount || 0
  const total = Math.max(subtotal - discountAmount, 0)

  if (!session) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <p className="text-xl font-bold mb-4">Please login to checkout</p>
        <Link
          href="/login"
          className="bg-slate-900 text-white px-6 py-3 rounded-xl font-semibold"
        >
          Login
        </Link>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <p className="text-xl font-bold mb-4">Your cart is empty</p>
        <Link href="/products" className="text-slate-900 underline">
          Browse Products
        </Link>
      </div>
    )
  }

  async function applyDiscount() {
    setDiscountError("")
    setDiscountData(null)

    const res = await fetch("/api/discounts/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: discountCode, orderTotal: subtotal }),
    })

    const data = await res.json()

    if (!res.ok) {
      setDiscountError(data.error)
    } else {
      setDiscountData(data)
    }
  }

  async function handlePlaceOrder(e) {
    e.preventDefault()
    setLoading(true)

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items,
        address,
        discountCode: discountData ? discountCode : null,
        total,
      }),
    })

    const data = await res.json()

    if (res.ok) {
      clearCart()
      router.push(`/orders/${data.id}`)
    } else {
      alert(data.error)
      setLoading(false)
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>

      <form onSubmit={handlePlaceOrder}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left — Address */}
          <div className="lg:col-span-2 space-y-6">
            <div className="border rounded-xl p-6">
              <h2 className="text-xl font-bold mb-4">Shipping Address</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-sm font-medium mb-1 block">Full Name</label>
                  <input
                    value={address.name}
                    onChange={(e) => setAddress({ ...address, name: e.target.value })}
                    required
                    placeholder="John Doe"
                    className="w-full border rounded-lg p-2 text-sm"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-medium mb-1 block">Address Line</label>
                  <input
                    value={address.line1}
                    onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                    required
                    placeholder="House No, Street, Area"
                    className="w-full border rounded-lg p-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">City</label>
                  <input
                    value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                    required
                    placeholder="Mumbai"
                    className="w-full border rounded-lg p-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">State</label>
                  <input
                    value={address.state}
                    onChange={(e) => setAddress({ ...address, state: e.target.value })}
                    required
                    placeholder="Maharashtra"
                    className="w-full border rounded-lg p-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Pincode</label>
                  <input
                    value={address.pincode}
                    onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                    required
                    placeholder="400001"
                    className="w-full border rounded-lg p-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Phone</label>
                  <input
                    value={address.phone}
                    onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                    required
                    placeholder="9876543210"
                    className="w-full border rounded-lg p-2 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Items Summary */}
            <div className="border rounded-xl p-6">
              <h2 className="text-xl font-bold mb-4">Order Items</h2>
              <div className="space-y-3">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                      {item.images?.[0] ? (
                        <img
                          src={item.images[0]}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                          No Img
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.name}</p>
                      <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                    </div>
                    <p className="text-sm font-semibold">
                      ₹{(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right — Summary */}
          <div className="lg:col-span-1">
            <div className="border rounded-xl p-6 space-y-4 sticky top-24">
              <h2 className="text-xl font-bold">Summary</h2>

              {/* Discount Code */}
              <div>
                <label className="text-sm font-medium mb-1 block">Coupon Code</label>
                <div className="flex gap-2">
                  <input
                    value={discountCode}
                    onChange={(e) => {
                      setDiscountCode(e.target.value.toUpperCase())
                      setDiscountData(null)
                      setDiscountError("")
                    }}
                    placeholder="SAVE20"
                    className="flex-1 border rounded-lg p-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={applyDiscount}
                    className="px-3 py-2 bg-slate-900 text-white text-sm rounded-lg hover:bg-slate-700"
                  >
                    Apply
                  </button>
                </div>
                {discountError && (
                  <p className="text-red-500 text-xs mt-1">{discountError}</p>
                )}
                {discountData && (
                  <p className="text-green-600 text-xs mt-1">
                    ✅ Discount applied — you save ₹{discountData.discountAmount.toFixed(2)}
                  </p>
                )}
              </div>

              {/* Price Breakdown */}
              <div className="space-y-2 text-sm border-t pt-4">
                <div className="flex justify-between">
                  <span className="text-gray-500">Subtotal</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>
                {discountData && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>- ₹{discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-lg border-t pt-2">
                  <span>Total</span>
                  <span>₹{total.toFixed(2)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-slate-900 text-white py-3 rounded-xl font-semibold hover:bg-slate-700 transition disabled:opacity-50"
              >
                {loading ? "Placing Order..." : "Place Order"}
              </button>

              <Link
                href="/cart"
                className="block text-center text-sm text-gray-500 hover:underline"
              >
                ← Back to Cart
              </Link>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}