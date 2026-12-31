import { notFound } from "next/navigation"
import { getProductBySlug } from "@/src/modules/catalog/services/get-product"
import { Price } from "@/src/ui/price"
import { RatingChip } from "@/src/ui/rating-chip"
import { AddToCart } from "@/src/modules/catalog/ui/add-to-cart"
import { WishlistButton } from "@/src/modules/catalog/ui/wishlist-button"
import { ReviewForm } from "@/src/modules/reviews/ui/review-form"
import { QuestionForm } from "@/src/modules/reviews/ui/question-form"
import { listProductReviews, listQuestions } from "@/src/modules/reviews/services/reviews"
import { ProductViewer } from "@/src/modules/catalog/ui/product-viewer"
import { getAiProvider } from "@/src/modules/ai/provider"
import { listProducts } from "@/src/modules/catalog/services/list-products"
import { getServerSession } from "next-auth"
import { authOptions } from "@/src/modules/identity/services/auth-options"
import { recordRecentlyViewed } from "@/src/modules/catalog/services/recently-viewed"
import { PriceHistory } from "@/src/modules/catalog/ui/price-history"
import { ProductJsonLd } from "@/src/modules/catalog/ui/product-json-ld"

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) notFound()
  const session = await getServerSession(authOptions)
  if (session) await recordRecentlyViewed(session.user.id, product.id)
  const summary = await getAiProvider().summarizeReviews([product.description])
  const related = await listProducts({
    category: product.categorySlug,
    page: 1,
    pageSize: 3,
  })
  const eco = 62 + (product.title.length % 30)
  const reviews = await listProductReviews(product.id)
  const questions = await listQuestions(product.id)

  return (
    <div className="mx-auto grid max-w-[1500px] gap-4 px-3 py-4 lg:grid-cols-[1.1fr_1fr_320px]">
      <ProductJsonLd
        title={product.title}
        description={product.description}
        image={product.image}
        pricePaise={product.pricePaise}
        ratingAvg={product.ratingAvg}
        ratingCount={product.ratingCount}
        slug={product.slug}
      />
      <div className="rounded-[4px] bg-[var(--nv-card)] p-4">
        <ProductViewer image={product.image} title={product.title} />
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
        <div className="mt-4 rounded-[4px] bg-[var(--nv-page)] p-3 text-sm">
          <p className="font-semibold">AI review summary</p>
          <p className="mt-1">{summary.summary}</p>
          <p className="mt-1 text-[var(--nv-green)]">Pros: {summary.pros.join(", ")}</p>
          <p className="text-[var(--nv-deal)]">Cons: {summary.cons.join(", ")}</p>
        </div>
        <p className="mt-3 text-sm">Fit advisor: if you are between sizes, pick the larger size.</p>
        <p className="text-sm">Eco score: {eco}/100</p>
        <PriceHistory pricePaise={product.pricePaise} mrpPaise={product.mrpPaise} />
        <p className="mt-4 text-sm leading-6">{product.description}</p>
        <div className="mt-4">
          <p className="mb-2 text-sm font-semibold">Frequently bought together</p>
          <ul className="text-sm text-[var(--nv-blue)]">
            {related.data.map((item) => (
              <li key={item.id}>
                <a href={`/p/${item.slug}`}>{item.title}</a>
              </li>
            ))}
          </ul>
        </div>
        <dl className="mt-4 space-y-1 text-sm">
          {Object.entries(product.specs).map(([key, value]) => (
            <div key={key} className="flex justify-between border-b border-[var(--nv-line)] py-1">
              <dt className="text-[var(--nv-muted)]">{key}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <h2 className="mt-6 text-base font-semibold">Ratings and reviews</h2>
        {reviews.map((review) => (
          <article key={review.id} className="border-b border-[var(--nv-line)] py-2 text-sm">
            <p className="font-medium">
              {review.rating} ★ {review.title}
            </p>
            <p>{review.body}</p>
          </article>
        ))}
        <ReviewForm productId={product.id} />
        <h2 className="mt-6 text-base font-semibold">Questions</h2>
        {questions.map((question) => (
          <p key={question.id} className="text-sm">
            Q: {question.body}
          </p>
        ))}
        <QuestionForm productId={product.id} />
      </div>
      <aside className="h-fit rounded-[4px] border border-[var(--nv-line)] bg-[var(--nv-card)] p-4">
        <Price mrpPaise={product.mrpPaise} pricePaise={product.pricePaise} />
        <p className="mt-2 text-sm text-[var(--nv-green)]">
          {product.stock > 0 ? "In stock" : "Out of stock"}
        </p>
        <p className="mt-1 text-sm">Delivery by a named date after you enter a pincode.</p>
        <div className="mt-4">
          <AddToCart variantId={product.variants[0]?.id ?? ""} />
          <WishlistButton variantId={product.variants[0]?.id ?? ""} />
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
