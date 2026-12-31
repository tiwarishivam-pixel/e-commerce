import { NextResponse } from "next/server"

export async function GET() {
  return NextResponse.json({
    openapi: "3.1.0",
    info: { title: "Nivaan Catalog API", version: "1.0.0" },
    paths: {
      "/api/v1/products": { get: { summary: "List products" } },
      "/api/v1/products/{slug}": { get: { summary: "Product detail" } },
      "/api/v1/categories": { get: { summary: "List categories" } },
      "/api/v1/brands": { get: { summary: "List brands" } },
      "/api/v1/search": { get: { summary: "Search products" } },
      "/api/v1/search/suggest": { get: { summary: "Autocomplete" } },
    },
  })
}
