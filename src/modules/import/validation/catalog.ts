import { z } from "zod"

export const variantSchema = z.object({
  sku: z.string().min(3),
  size: z.string().nullable().optional(),
  color: z.string().nullable().optional(),
  mrpPaise: z.number().int().min(100),
  pricePaise: z.number().int().min(100),
  stock: z.number().int().min(0),
})

export const productSchema = z.object({
  externalId: z.string().min(1),
  title: z.string().min(3),
  brand: z.string().min(1),
  categorySlug: z.string().min(1),
  sellerSlug: z.string().min(1),
  description: z.string(),
  returnDays: z.number().int().min(0).optional(),
  codEligible: z.boolean().optional(),
  specs: z.record(z.string(), z.string()).optional(),
  images: z.array(z.string()).optional(),
  variants: z.array(variantSchema).min(1),
})

export const catalogFileSchema = z.object({
  schemaVersion: z.literal(1),
  source: z.string().min(1),
  products: z.array(z.unknown()),
})

export type CatalogProduct = z.infer<typeof productSchema>
