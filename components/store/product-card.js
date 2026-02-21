"use client"

import Link from "next/link"
import { useCartStore } from "@/store/cart"
import { ShoppingCart } from "lucide-react"

export default function ProductCard({ product }) {
  const addItem = useCartStore((s) => s.addItem)

  return (
    <div className="border rounded-xl overflow-hidden hover:shadow-md transition group">
      <Link href={`/products/${product.slug}`}>
        <div className="aspect-square bg-gray-100 overflow-hidden">
          {product.images?.[0] ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
              No Image
            </div>
          )}
        </div>
        <div className="p-3">
          <p className="text-xs text-gray-500 mb-1">{product.category?.name}</p>
          <h3 className="font-semibold text-sm line-clamp-2">{product.name}</h3>
          <p className="font-bold mt-1">₹{product.price}</p>
        </div>
      </Link>
      <div className="px-3 pb-3">
        <button
          onClick={() => addItem(product)}
          disabled={product.stock === 0}
          className="w-full flex items-center justify-center gap-2 bg-slate-900 text-white text-sm py-2 rounded-lg hover:bg-slate-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ShoppingCart size={14} />
          {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
        </button>
      </div>
    </div>
  )
}