import Link from "next/link"
import { Price } from "@/src/ui/price"
import { RatingChip } from "@/src/ui/rating-chip"
import type { ProductCardModel } from "@/src/modules/catalog/types"

export function ProductCard({ product }: { product: ProductCardModel }) {
  return (
    <Link
      href={`/p/${product.slug}`}
      className="block rounded-[4px] bg-[var(--nv-card)] p-2 shadow-sm hover:shadow-md"
    >
      <div className="mb-2 flex aspect-square items-center justify-center bg-[var(--nv-page)]">
        {product.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.image} alt={product.title} className="h-full w-full object-contain" />
        ) : (
          <span className="text-xs text-[var(--nv-muted)]">No image</span>
        )}
      </div>
      <p className="line-clamp-2 text-sm text-[var(--nv-ink)]">{product.title}</p>
      <div className="mt-1">
        <RatingChip value={product.ratingAvg} count={product.ratingCount} />
      </div>
      <div className="mt-1">
        <Price mrpPaise={product.mrpPaise} pricePaise={product.pricePaise} />
      </div>
    </Link>
  )
}
