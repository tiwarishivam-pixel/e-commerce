"use client"

import { useRouter, useSearchParams } from "next/navigation"

export default function SortSelect({ sort }) {
  const router = useRouter()
  const searchParams = useSearchParams()

  function handleSort(e) {
    const params = new URLSearchParams(searchParams.toString())
    params.set("sort", e.target.value)
    params.delete("page")
    router.push(`/products?${params.toString()}`)
  }

  return (
    <select
      defaultValue={sort}
      onChange={handleSort}
      className="border text-sm rounded-lg p-2"
    >
      <option value="createdAt_desc">Newest</option>
      <option value="price_asc">Price: Low to High</option>
      <option value="price_desc">Price: High to Low</option>
      <option value="name_asc">Name: A-Z</option>
    </select>
  )
}