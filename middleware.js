import { withAuth } from "next-auth/middleware"

export default withAuth({
  callbacks: {
    authorized({ token, req }) {
      // Admin routes — only ADMIN role allowed
      if (req.nextUrl.pathname.startsWith("/admin")) {
        return token?.role === "ADMIN"
      }
      // Protected routes — any logged in user
      if (
        req.nextUrl.pathname.startsWith("/checkout") ||
        req.nextUrl.pathname.startsWith("/orders")
      ) {
        return !!token
      }
      return true
    },
  },
})

export const config = {
  matcher: ["/admin/:path*", "/checkout/:path*", "/orders/:path*"],
}