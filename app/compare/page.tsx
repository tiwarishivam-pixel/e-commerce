import { listProducts } from "@/src/modules/catalog/services/list-products"
import { getAiProvider } from "@/src/modules/ai/provider"
import { Price } from "@/src/ui/price"
import { RatingChip } from "@/src/ui/rating-chip"

export default async function ComparePage() {
  const result = await listProducts({ page: 1, pageSize: 3, sort: "popularity" })
  const verdict = await getAiProvider().compareVerdict(result.data.map((p) => p.title))
  return (
    <div className="mx-auto max-w-[1200px] px-3 py-6">
      <h1 className="mb-4 text-2xl font-semibold">Compare</h1>
      <div className="grid gap-3 md:grid-cols-3">
        {result.data.map((product) => (
          <div key={product.id} className="rounded-[8px] bg-[var(--nv-card)] p-4">
            <p className="font-medium">{product.title}</p>
            <RatingChip value={product.ratingAvg} count={product.ratingCount} />
            <Price mrpPaise={product.mrpPaise} pricePaise={product.pricePaise} />
          </div>
        ))}
      </div>
      <p className="mt-4 rounded-[8px] bg-[var(--nv-card)] p-4 text-sm">{verdict}</p>
    </div>
  )
}
