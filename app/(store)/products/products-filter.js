"use client"

import { useRouter, useSearchParams } from "next/navigation"

export default function ProductsFilter({ categories }) {
  const router = useRouter()
  const searchParams = useSearchParams()

  function updateFilter(key, value) {
    const params = new URLSearchParams(searchParams.toString())
    if (value) {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    params.delete("page")
    router.push(`/products?${params.toString()}`)
  }

  const activeCategory = searchParams.get("category") || ""
  const activeSearch = searchParams.get("search") || ""

  return (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <h3 className="font-semibold mb-3">Search</h3>
        <input
          type="text"
          defaultValue={activeSearch}
          placeholder="Search products..."
          onKeyDown={(e) => {
            if (e.key === "Enter") updateFilter("search", e.target.value)
          }}
          className="w-full border rounded-lg p-2 text-sm"
        />
      </div>

      {/* Categories */}
      <div>
        <h3 className="font-semibold mb-3">Categories</h3>
        <div className="space-y-2">
          <button
            onClick={() => updateFilter("category", "")}
            className={`block w-full text-left text-sm px-3 py-2 rounded-lg transition ${
              !activeCategory
                ? "bg-slate-900 text-white"
                : "hover:bg-gray-100"
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => updateFilter("category", cat.slug)}
              className={`block w-full text-left text-sm px-3 py-2 rounded-lg transition ${
                activeCategory === cat.slug
                  ? "bg-slate-900 text-white"
                  : "hover:bg-gray-100"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}