import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const discounts = await prisma.discount.findMany({
      orderBy: { createdAt: "desc" },
    })
    return NextResponse.json(discounts)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch discounts" }, { status: 500 })
  }
}

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { code, type, value, minOrder, maxUses, expiresAt, isActive } =
      await req.json()

    if (!code || !type || !value) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const discount = await prisma.discount.create({
      data: {
        code: code.toUpperCase().trim(),
        type,
        value: parseFloat(value),
        minOrder: minOrder ? parseFloat(minOrder) : null,
        maxUses: maxUses ? parseInt(maxUses) : null,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        isActive: isActive ?? true,
      },
    })

    return NextResponse.json(discount, { status: 201 })
  } catch (error) {
    if (error.code === "P2002") {
      return NextResponse.json({ error: "Discount code already exists" }, { status: 400 })
    }
    return NextResponse.json({ error: "Failed to create discount" }, { status: 500 })
  }
}