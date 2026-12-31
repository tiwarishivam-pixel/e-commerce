import { prisma } from "@/src/server/db"
import { getCart } from "@/src/modules/cart/services/cart"
import { reserveStock } from "@/src/modules/inventory/services/reserve"
import { captureSandboxPayment } from "@/src/modules/payments/services/sandbox"
import { sendSandboxEmail } from "@/src/modules/identity/services/mailbox"
import type { z } from "zod"
import type { placeOrderSchema } from "@/src/modules/checkout/validation/checkout"

export async function placeOrder(
  userId: string,
  input: z.infer<typeof placeOrderSchema>,
  idempotencyKey: string,
) {
  const existing = await prisma.order.findUnique({ where: { idempotencyKey } })
  if (existing) return existing

  const cart = await getCart(userId)
  if (!cart.lines.length) throw new Error("EMPTY_CART")

  const cartRows = await prisma.cartItem.findMany({
    where: { userId },
    include: { variant: { include: { product: true } } },
  })

  for (const line of cart.lines) {
    await reserveStock(line.variantId, line.quantity)
  }

  let discountPaise = 0
  let couponId: string | undefined
  if (input.couponCode) {
    const coupon = await prisma.coupon.findUnique({
      where: { code: input.couponCode.toUpperCase() },
    })
    if (coupon?.isActive) {
      couponId = coupon.id
      discountPaise =
        coupon.type === "PERCENTAGE"
          ? Math.round((cart.pricePaise * coupon.value) / 100)
          : coupon.value
    }
  }

  const shippingPaise = cart.pricePaise >= 49900 ? 0 : 4000
  const totalPaise = Math.max(cart.pricePaise - discountPaise, 0) + shippingPaise
  const payment = await captureSandboxPayment(input.paymentMethod)
  const eta = new Date()
  eta.setDate(eta.getDate() + (input.slot === "Standard delivery" || !input.slot ? 4 : 1))

  const existingAddress = await prisma.address.findFirst({
    where: { userId, line1: input.address.line1, pincode: input.address.pincode },
  })
  if (!existingAddress) {
    await prisma.address.create({
      data: { userId, ...input.address, isDefault: true },
    })
  }

  const order = await prisma.order.create({
    data: {
      userId,
      status: "CONFIRMED",
      addressSnapshot: { ...input.address, slot: input.slot ?? "Standard delivery" },
      subtotalPaise: cart.pricePaise,
      discountPaise,
      shippingPaise,
      totalPaise,
      couponId,
      paymentMethod: input.paymentMethod,
      idempotencyKey,
      estimatedDelivery: eta,
      awb: `NVN${Date.now()}`,
      courier: "Nivaan Logistics",
      items: {
        create: cartRows.map((item) => ({
          variantId: item.variantId,
          sellerId: item.variant.product.sellerId,
          title: item.variant.product.title,
          sku: item.variant.sku,
          quantity: item.quantity,
          mrpPaise: item.variant.mrpPaise,
          pricePaise: item.variant.pricePaise,
        })),
      },
      events: {
        create: [
          { status: "CONFIRMED", message: "Order placed" },
          { status: "CONFIRMED", message: `Payment ${payment.status}` },
          {
            status: "CONFIRMED",
            message: `Delivery slot: ${input.slot ?? "Standard delivery"}`,
          },
        ],
      },
      payments: {
        create: {
          provider: "sandbox",
          providerRef: payment.providerRef,
          method: input.paymentMethod,
          status: payment.status,
          amountPaise: totalPaise,
          idempotencyKey: `pay_${idempotencyKey}`,
        },
      },
    },
  })

  await prisma.cartItem.deleteMany({ where: { userId } })
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (user) {
    await sendSandboxEmail(
      user.email,
      `Nivaan order ${order.id.slice(-8).toUpperCase()} confirmed`,
      `Your order total is ₹${(totalPaise / 100).toFixed(0)}. Estimated delivery ${eta.toDateString()}.`,
    )
  }
  return order
}
