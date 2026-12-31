import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { NextResponse } from "next/server"

export async function GET() {
  const dir = path.join(process.cwd(), "data/catalog/products")
  const products = readdirSync(dir)
    .filter((name) => name.endsWith(".json"))
    .flatMap((name) => {
      const file = JSON.parse(readFileSync(path.join(dir, name), "utf8")) as {
        products: unknown[]
      }
      return file.products
    })
  return NextResponse.json({ schemaVersion: 1, source: "nivaan-mock-supplier", products })
}
