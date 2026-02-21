"use client"

import { useState } from "react"
import { useCartStore } from "@/store/cart"
import { ShoppingCart, Check } from "lucide-react"

export default function AddToCartButton({ product }) {
  const addItem = useCartStore((s) => s.addItem)
  const [added, setAdded] = useState(false)

  function handleAdd() {
    addItem(product)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  if (product.stock === 0) {
    return (
      <button disabled className="w-full py-3 bg-gray-200 text-gray-500 rounded-xl font-semibold cursor-not-allowed">
        Out of Stock
      </button>
    )
  }

  return (
    <button
      onClick={handleAdd}
      className={`w-full py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition ${
        added
          ? "bg-green-600 text-white"
          : "bg-slate-900 text-white hover:bg-slate-700"
      }`}
    >
      {added ? <Check size={18} /> : <ShoppingCart size={18} />}
      {added ? "Added to Cart!" : "Add to Cart"}
    </button>
  )
}