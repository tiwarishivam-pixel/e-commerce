import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(req) {
  try {
    const { code, orderTotal } = await req.json()

    const discount = await prisma.discount.findUnique({
      where: { code: code.toUpperCase().trim() },
    })

    if (!discount) {
      return NextResponse.json({ error: "Invalid discount code" }, { status: 404 })
    }

    if (!discount.isActive) {
      return NextResponse.json({ error: "Discount code is inactive" }, { status: 400 })
    }

    if (discount.expiresAt && new Date() > discount.expiresAt) {
      return NextResponse.json({ error: "Discount code has expired" }, { status: 400 })
    }

    if (discount.maxUses && discount.usedCount >= discount.maxUses) {
      return NextResponse.json({ error: "Discount code has reached max uses" }, { status: 400 })
    }

    if (discount.minOrder && orderTotal < discount.minOrder) {
      return NextResponse.json(
        { error: `Minimum order amount is ₹${discount.minOrder}` },
        { status: 400 }
      )
    }

    const discountAmount =
      discount.type === "PERCENTAGE"
        ? (orderTotal * discount.value) / 100
        : discount.value

    return NextResponse.json({
      valid: true,
      discount,
      discountAmount: Math.min(discountAmount, orderTotal),
    })
  } catch (error) {
    return NextResponse.json({ error: "Failed to validate discount" }, { status: 500 })
  }
}