import { NextResponse } from "next/server"
import { prisma } from "@/src/server/db"
import { cachePing } from "@/src/server/cache"

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`
    const cache = await cachePing()
    if (!cache) return NextResponse.json({ status: "degraded", cache: false }, { status: 503 })
    return NextResponse.json({ status: "ready", cache: true })
  } catch {
    return NextResponse.json({ status: "not_ready" }, { status: 503 })
  }
}
