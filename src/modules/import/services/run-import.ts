import { prisma } from "@/src/server/db"
import {
  catalogFileSchema,
  productSchema,
  type CatalogProduct,
} from "@/src/modules/import/validation/catalog"
import { slugify } from "@/src/modules/import/services/slug"

export type ImportReport = {
  jobId: string
  totalRows: number
  successRows: number
  errorRows: number
  errors: Array<{ rowNumber: number; message: string }>
}

async function ensureSeller(slug: string) {
  const existing = await prisma.seller.findUnique({ where: { slug } })
  if (existing) return existing
  const email = `${slug}@seller.nivaan.local`
  const user = await prisma.user.upsert({
    where: { email },
    update: {},
    create: { email, name: slug, role: "SELLER", emailVerifiedAt: new Date() },
  })
  return prisma.seller.create({
    data: {
      userId: user.id,
      storeName: slug,
      slug,
      pickupPincode: "560001",
      status: "ACTIVE",
    },
  })
}

async function upsertProduct(source: string, product: CatalogProduct) {
  const brand = await prisma.brand.upsert({
    where: { slug: slugify(product.brand) },
    update: { name: product.brand },
    create: { name: product.brand, slug: slugify(product.brand) },
  })
  const category = await prisma.category.upsert({
    where: { slug: product.categorySlug },
    update: {},
    create: { name: product.categorySlug, slug: product.categorySlug },
  })
  const seller = await ensureSeller(product.sellerSlug)
  const slug = `${slugify(product.title)}-${product.externalId}`

  const saved = await prisma.product.upsert({
    where: { source_externalId: { source, externalId: product.externalId } },
    update: {
      title: product.title,
      description: product.description,
      specs: product.specs ?? {},
      brandId: brand.id,
      categoryId: category.id,
      sellerId: seller.id,
      status: "LIVE",
      returnDays: product.returnDays ?? 7,
      codEligible: product.codEligible ?? true,
    },
    create: {
      externalId: product.externalId,
      source,
      title: product.title,
      slug,
      description: product.description,
      specs: product.specs ?? {},
      brandId: brand.id,
      categoryId: category.id,
      sellerId: seller.id,
      returnDays: product.returnDays ?? 7,
      codEligible: product.codEligible ?? true,
    },
  })

  for (const variant of product.variants) {
    await prisma.productVariant.upsert({
      where: { sku: variant.sku },
      update: {
        productId: saved.id,
        size: variant.size ?? null,
        color: variant.color ?? null,
        mrpPaise: variant.mrpPaise,
        pricePaise: variant.pricePaise,
        stock: variant.stock,
      },
      create: {
        productId: saved.id,
        sku: variant.sku,
        size: variant.size ?? null,
        color: variant.color ?? null,
        mrpPaise: variant.mrpPaise,
        pricePaise: variant.pricePaise,
        stock: variant.stock,
      },
    })
  }

  const imageUrl = product.images?.[0] ?? `/media/products/${product.externalId}.svg`
  const existingImage = await prisma.productImage.findFirst({ where: { productId: saved.id } })
  if (!existingImage) {
    await prisma.productImage.create({
      data: { productId: saved.id, url: imageUrl, alt: product.title, sortOrder: 0 },
    })
  }
}

export async function runCatalogImport(raw: unknown): Promise<ImportReport> {
  const file = catalogFileSchema.parse(raw)
  const job = await prisma.importJob.create({
    data: { source: file.source, status: "RUNNING", totalRows: file.products.length },
  })

  const seen = new Set<string>()
  const errors: Array<{ rowNumber: number; message: string }> = []
  let successRows = 0

  for (const [index, row] of file.products.entries()) {
    const parsed = productSchema.safeParse(row)
    if (!parsed.success) {
      errors.push({
        rowNumber: index + 1,
        message: parsed.error.issues[0]?.message ?? "Invalid row",
      })
      continue
    }
    if (parsed.data.variants.some((v) => v.pricePaise > v.mrpPaise)) {
      errors.push({ rowNumber: index + 1, message: "Selling price cannot exceed MRP" })
      continue
    }
    if (seen.has(parsed.data.externalId)) {
      errors.push({ rowNumber: index + 1, message: "Duplicate externalId in this file" })
      continue
    }
    seen.add(parsed.data.externalId)
    try {
      await upsertProduct(file.source, parsed.data)
      successRows += 1
    } catch (error) {
      errors.push({
        rowNumber: index + 1,
        message: error instanceof Error ? error.message : "Import failed",
      })
    }
  }

  if (errors.length) {
    await prisma.importRowError.createMany({
      data: errors.map((err) => ({
        jobId: job.id,
        rowNumber: err.rowNumber,
        message: err.message,
      })),
    })
  }

  await prisma.importJob.update({
    where: { id: job.id },
    data: {
      status: "COMPLETED",
      successRows,
      errorRows: errors.length,
      finishedAt: new Date(),
      report: { errors },
    },
  })

  return {
    jobId: job.id,
    totalRows: file.products.length,
    successRows,
    errorRows: errors.length,
    errors,
  }
}
