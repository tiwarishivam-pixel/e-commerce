import { prisma } from "@/lib/prisma"
import ProductsClient from "./products-client"

export default async function ProductsPage() {
  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      include: { category: { select: { name: true } } },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ])

  return <ProductsClient initialProducts={products} categories={categories} />
}