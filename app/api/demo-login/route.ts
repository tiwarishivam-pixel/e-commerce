import { NextResponse } from "next/server"

const accounts = {
  customer: "shopper@nivaan.local",
  seller: "seller@nivaan.local",
  admin: "admin@nivaan.local",
} as const

export async function POST(req: Request) {
  const body = (await req.json()) as { role?: keyof typeof accounts }
  const email = body.role ? accounts[body.role] : undefined
  if (!email) return NextResponse.json({ error: "Unknown demo role" }, { status: 400 })
  return NextResponse.json({ email, password: "Market#2026" })
}
