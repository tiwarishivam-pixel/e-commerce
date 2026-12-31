import { z } from "zod"
import { prisma } from "@/src/server/db"

export const GUEST_CART_COOKIE = "nivaan_guest_cart"

const guestLineSchema = z.object({
  variantId: z.string().min(1),
  quantity: z.number().int().min(1).max(10),
})

export type GuestLine = z.infer<typeof guestLineSchema>

export function parseGuestCart(raw: string | undefined): GuestLine[] {
  if (!raw) return []
  try {
    const parsed = z.array(guestLineSchema).max(30).safeParse(JSON.parse(raw))
    return parsed.success ? parsed.data : []
  } catch {
    return []
  }
}

export function serializeGuestCart(lines: GuestLine[]) {
  return JSON.stringify(lines.slice(0, 30))
}

export function upsertGuestLine(lines: GuestLine[], variantId: string, quantity: number) {
  const next = [...lines]
  const index = next.findIndex((line) => line.variantId === variantId)
  if (index >= 0) {
    next[index] = {
      variantId,
      quantity: Math.min(10, next[index].quantity + quantity),
    }
    return next
  }
  next.push({ variantId, quantity: Math.min(10, quantity) })
  return next
}

export function setGuestQty(lines: GuestLine[], variantId: string, quantity: number) {
  if (quantity <= 0) return lines.filter((line) => line.variantId !== variantId)
  return lines.map((line) =>
    line.variantId === variantId ? { variantId, quantity: Math.min(10, quantity) } : line,
  )
}

export async function hydrateGuestCart(lines: GuestLine[]) {
  if (!lines.length) {
    return { lines: [], mrpPaise: 0, pricePaise: 0, discountPaise: 0 }
  }
  const variants = await prisma.productVariant.findMany({
    where: { id: { in: lines.map((line) => line.variantId) } },
    include: { product: { include: { images: { take: 1 }, seller: true } } },
  })
  const byId = new Map(variants.map((variant) => [variant.id, variant]))
  const hydrated = lines.flatMap((line) => {
    const variant = byId.get(line.variantId)
    if (!variant) return []
    return [
      {
        id: `guest-${variant.id}`,
        variantId: variant.id,
        quantity: line.quantity,
        title: variant.product.title,
        slug: variant.product.slug,
        image: variant.product.images[0]?.url ?? null,
        seller: variant.product.seller.storeName,
        size: variant.size,
        color: variant.color,
        mrpPaise: variant.mrpPaise,
        pricePaise: variant.pricePaise,
        stock: variant.stock,
      },
    ]
  })
  const mrpPaise = hydrated.reduce((sum, line) => sum + line.mrpPaise * line.quantity, 0)
  const pricePaise = hydrated.reduce((sum, line) => sum + line.pricePaise * line.quantity, 0)
  return { lines: hydrated, mrpPaise, pricePaise, discountPaise: mrpPaise - pricePaise }
}
