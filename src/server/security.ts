const MUTATING = new Set(["POST", "PUT", "PATCH", "DELETE"])

export function assertSameOrigin(req: Request) {
  if (!MUTATING.has(req.method)) return
  // API-key clients are not cookie-authenticated, so CSRF does not apply.
  if (req.headers.get("authorization") || req.headers.get("x-api-key")) return

  const origin = req.headers.get("origin")
  const host = req.headers.get("host")
  if (!origin || !host) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("CSRF_ORIGIN_MISSING")
    }
    return
  }
  const originHost = new URL(origin).host
  if (originHost !== host) {
    throw new Error("CSRF_ORIGIN_MISMATCH")
  }
}

export const securityHeaders: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Content-Security-Policy":
    "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; font-src 'self' data:; connect-src 'self'",
}
