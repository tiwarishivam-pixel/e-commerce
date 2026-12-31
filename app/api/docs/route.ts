import { NextResponse } from "next/server"

export async function GET() {
  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Nivaan Catalog API</title></head>
<body style="font-family:Inter,sans-serif;max-width:720px;margin:40px auto;padding:0 16px">
  <h1>Nivaan Catalog API</h1>
  <p>JSON catalog endpoints. OpenAPI: <a href="/api/v1/openapi.json">/api/v1/openapi.json</a></p>
  <ul>
    <li><a href="/api/v1/products">GET /api/v1/products</a></li>
    <li>GET /api/v1/products/:slug</li>
    <li><a href="/api/v1/categories">GET /api/v1/categories</a></li>
    <li><a href="/api/v1/brands">GET /api/v1/brands</a></li>
    <li><a href="/api/v1/search?q=phone">GET /api/v1/search</a></li>
    <li><a href="/api/v1/search/suggest?q=ph">GET /api/v1/search/suggest</a></li>
  </ul>
</body></html>`
  return new NextResponse(html, { headers: { "content-type": "text/html; charset=utf-8" } })
}
