import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function PUT(req, { params }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { code, type, value, minOrder, maxUses, expiresAt, isActive } =
      await req.json()

    const discount = await prisma.discount.update({
      where: { id: params.id },
      data: {
        code: code.toUpperCase().trim(),
        type,
        value: parseFloat(value),
        minOrder: minOrder ? parseFloat(minOrder) : null,
        maxUses: maxUses ? parseInt(maxUses) : null,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        isActive,
      },
    })

    return NextResponse.json(discount)
  } catch (error) {
    return NextResponse.json({ error: "Failed to update discount" }, { status: 500 })
  }
}

export async function DELETE(req, { params }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await prisma.discount.delete({ where: { id: params.id } })
    return NextResponse.json({ message: "Discount deleted" })
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete discount" }, { status: 500 })
  }
}