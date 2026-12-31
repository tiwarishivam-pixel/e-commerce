import { cookies } from "next/headers"
import { getServerSession } from "next-auth"
import { authOptions } from "@/src/modules/identity/services/auth-options"
import { addToCart, getCart, updateCartQty } from "@/src/modules/cart/services/cart"
import {
  GUEST_CART_COOKIE,
  hydrateGuestCart,
  parseGuestCart,
  serializeGuestCart,
  setGuestQty,
  upsertGuestLine,
} from "@/src/modules/cart/services/guest-cart"
import { prisma } from "@/src/server/db"
import { getRequestId, jsonError, jsonOk } from "@/src/server/http"
import { assertSameOrigin } from "@/src/server/security"
import { z } from "zod"

const cartCookie = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 14,
}

async function readGuestLines() {
  const jar = await cookies()
  return parseGuestCart(jar.get(GUEST_CART_COOKIE)?.value)
}

async function writeGuestLines(lines: ReturnType<typeof parseGuestCart>) {
  const jar = await cookies()
  jar.set(GUEST_CART_COOKIE, serializeGuestCart(lines), cartCookie)
}

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (session) return jsonOk(await getCart(session.user.id), { requestId: getRequestId(req) })
  return jsonOk(await hydrateGuestCart(await readGuestLines()), { requestId: getRequestId(req) })
}

export async function POST(req: Request) {
  const requestId = getRequestId(req)
  try {
    assertSameOrigin(req)
    const body = z
      .object({ variantId: z.string(), quantity: z.number().int().min(1).max(10).default(1) })
      .parse(await req.json())
    const session = await getServerSession(authOptions)
    if (session) {
      await addToCart(session.user.id, body.variantId, body.quantity)
      return jsonOk(await getCart(session.user.id), { requestId })
    }
    const variant = await prisma.productVariant.findUnique({ where: { id: body.variantId } })
    if (!variant || variant.stock < body.quantity) throw new Error("INSUFFICIENT_STOCK")
    const lines = upsertGuestLine(await readGuestLines(), body.variantId, body.quantity)
    await writeGuestLines(lines)
    return jsonOk(await hydrateGuestCart(lines), { requestId })
  } catch (error) {
    if (error instanceof Error && error.message === "INSUFFICIENT_STOCK") {
      return jsonError("INSUFFICIENT_STOCK", "Not enough stock", 409, requestId)
    }
    return jsonError("INTERNAL", "Could not update cart", 500, requestId)
  }
}

export async function PATCH(req: Request) {
  const requestId = getRequestId(req)
  try {
    assertSameOrigin(req)
    const body = z
      .object({ variantId: z.string(), quantity: z.number().int().min(0).max(10) })
      .parse(await req.json())
    const session = await getServerSession(authOptions)
    if (session) {
      await updateCartQty(session.user.id, body.variantId, body.quantity)
      return jsonOk(await getCart(session.user.id), { requestId })
    }
    const lines = setGuestQty(await readGuestLines(), body.variantId, body.quantity)
    await writeGuestLines(lines)
    return jsonOk(await hydrateGuestCart(lines), { requestId })
  } catch {
    return jsonError("INTERNAL", "Could not update cart", 500, requestId)
  }
}
