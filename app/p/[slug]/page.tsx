import { notFound } from "next/navigation"
import { getProductBySlug } from "@/src/modules/catalog/services/get-product"
import { Price } from "@/src/ui/price"
import { RatingChip } from "@/src/ui/rating-chip"
import { Button } from "@/src/ui/button"

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) notFound()

  return (
    <div className="mx-auto grid max-w-[1500px] gap-4 px-3 py-4 lg:grid-cols-[1.1fr_1fr_320px]">
      <div className="rounded-[4px] bg-[var(--nv-card)] p-4">
        {product.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image}
            alt={product.title}
            className="mx-auto max-h-[480px] object-contain"
          />
        )}
      </div>
      <div className="rounded-[4px] bg-[var(--nv-card)] p-4">
        <p className="text-sm text-[var(--nv-muted)]">{product.brand}</p>
        <h1 className="mt-1 text-xl font-medium">{product.title}</h1>
        <div className="mt-2">
          <RatingChip value={product.ratingAvg} count={product.ratingCount} />
        </div>
        <div className="mt-3">
          <Price mrpPaise={product.mrpPaise} pricePaise={product.pricePaise} />
        </div>
        <p className="mt-3 text-sm text-[var(--nv-offer)]">
          Bank offer: 10% off on sandbox UPI, up to ₹150
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {product.variants.map((variant) => (
            <span
              key={variant.id}
              className="rounded-[4px] border border-[var(--nv-line)] px-2 py-1 text-xs"
            >
              {[variant.color, variant.size].filter(Boolean).join(" / ") || variant.sku}
            </span>
          ))}
        </div>
        <p className="mt-4 text-sm leading-6">{product.description}</p>
        <dl className="mt-4 space-y-1 text-sm">
          {Object.entries(product.specs).map(([key, value]) => (
            <div key={key} className="flex justify-between border-b border-[var(--nv-line)] py-1">
              <dt className="text-[var(--nv-muted)]">{key}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <aside className="h-fit rounded-[4px] border border-[var(--nv-line)] bg-[var(--nv-card)] p-4">
        <Price mrpPaise={product.mrpPaise} pricePaise={product.pricePaise} />
        <p className="mt-2 text-sm text-[var(--nv-green)]">
          {product.stock > 0 ? "In stock" : "Out of stock"}
        </p>
        <p className="mt-1 text-sm">Delivery by a named date after you enter a pincode.</p>
        <div className="mt-4 space-y-2">
          <Button variant="cart" className="w-full">
            Add to Cart
          </Button>
          <Button variant="buy" className="w-full">
            Buy Now
          </Button>
        </div>
        <p className="mt-4 text-xs text-[var(--nv-muted)]">
          Sold by {product.seller.name}
          <br />
          {product.returnDays}-day returns ·{" "}
          {product.codEligible ? "COD available" : "Prepaid only"}
        </p>
      </aside>
    </div>
  )
}
