import { prisma } from "@/lib/prisma"
import CategoriesClient from "./categories-client"

export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { products: true } } },
  })

  return <CategoriesClient initialCategories={categories} />
}