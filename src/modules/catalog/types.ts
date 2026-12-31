export type ProductCardModel = {
  id: string
  slug: string
  title: string
  brand: string
  category: string
  categorySlug: string
  image: string | null
  ratingAvg: number
  ratingCount: number
  mrpPaise: number
  pricePaise: number
  stock: number
}

export type ProductDetailModel = ProductCardModel & {
  description: string
  specs: Record<string, string>
  returnDays: number
  codEligible: boolean
  seller: { name: string; slug: string; ratingAvg: number }
  variants: Array<{
    id: string
    sku: string
    size: string | null
    color: string | null
    mrpPaise: number
    pricePaise: number
    stock: number
  }>
  images: string[]
}
