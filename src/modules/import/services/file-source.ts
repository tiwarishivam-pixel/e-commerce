import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { runCatalogImport } from "@/src/modules/import/services/run-import"

export async function importCatalogFromDisk(
  root = path.join(process.cwd(), "data/catalog/products"),
) {
  const files = readdirSync(root).filter((name) => name.endsWith(".json"))
  const reports = []
  for (const file of files) {
    const raw = JSON.parse(readFileSync(path.join(root, file), "utf8"))
    reports.push(await runCatalogImport(raw))
  }
  return reports
}
