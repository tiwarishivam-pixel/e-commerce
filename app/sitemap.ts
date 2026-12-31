import type { MetadataRoute } from "next"
import { prisma } from "@/src/server/db"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await prisma.product.findMany({
    where: { status: "LIVE" },
    select: { slug: true, updatedAt: true },
    take: 500,
  })
  const base = process.env.APP_URL ?? "http://localhost:3000"
  return [
    { url: base, lastModified: new Date() },
    { url: `${base}/search`, lastModified: new Date() },
    ...products.map((product) => ({
      url: `${base}/p/${product.slug}`,
      lastModified: product.updatedAt,
    })),
  ]
}
