import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { getToken } from "next-auth/jwt"
import { securityHeaders } from "@/src/server/security"

export async function middleware(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? crypto.randomUUID()
  const res = NextResponse.next()
  res.headers.set("x-request-id", requestId)
  for (const [key, value] of Object.entries(securityHeaders)) {
    res.headers.set(key, value)
  }

  const path = req.nextUrl.pathname
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET })

  if (path.startsWith("/admin") && token?.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/login", req.url))
  }
  if (path.startsWith("/seller") && token?.role !== "SELLER" && token?.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/login", req.url))
  }
  if (
    (path.startsWith("/checkout") || path.startsWith("/orders") || path.startsWith("/account")) &&
    !token
  ) {
    return NextResponse.redirect(new URL("/login", req.url))
  }
  return res
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|media/).*)"],
}
