export function ProductJsonLd({
  title,
  description,
  image,
  pricePaise,
  ratingAvg,
  ratingCount,
  slug,
}: {
  title: string
  description: string
  image: string | null
  pricePaise: number
  ratingAvg: number
  ratingCount: number
  slug: string
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: title,
    description,
    image: image ?? undefined,
    url: `/p/${slug}`,
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: (pricePaise / 100).toFixed(2),
      availability: "https://schema.org/InStock",
    },
    aggregateRating:
      ratingCount > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: ratingAvg,
            reviewCount: ratingCount,
          }
        : undefined,
  }
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
  )
}
