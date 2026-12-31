import { mkdirSync, writeFileSync } from "node:fs"
import path from "node:path"

const colors = ["#2874F0", "#FB641B", "#388E3C", "#172337", "#7B2FF7", "#C45500"]

function writePlaceholder(externalId: string, title: string, index: number) {
  const dir = path.join(process.cwd(), "public/media/products")
  mkdirSync(dir, { recursive: true })
  const fill = colors[index % colors.length]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" viewBox="0 0 640 640">
  <rect width="640" height="640" fill="#F1F3F6"/>
  <rect x="80" y="80" width="480" height="480" rx="16" fill="${fill}"/>
  <text x="320" y="310" text-anchor="middle" fill="#ffffff" font-family="Inter, sans-serif" font-size="28">${title.slice(0, 28)}</text>
  <text x="320" y="350" text-anchor="middle" fill="#FFE14A" font-family="Inter, sans-serif" font-size="18">Nivaan</text>
</svg>`
  writeFileSync(path.join(dir, `${externalId}.svg`), svg)
}

const categories = [
  "mobiles",
  "electronics",
  "fashion",
  "home",
  "appliances",
  "beauty",
  "grocery",
  "books",
  "toys",
  "sports",
] as const

const brands = [
  "Nivaan Basics",
  "Aaroh",
  "Kite",
  "Saffron",
  "Deccan",
  "Northline",
  "Pixelbay",
  "Urbanloom",
  "Harvest",
  "Playnest",
]

const sellers = ["nivaan-retail", "deccan-mart", "northline-store", "urbanloom-hub"]

const nouns: Record<(typeof categories)[number], string[]> = {
  mobiles: ["5G Phone", "Budget Phone", "Camera Phone", "Gaming Phone"],
  electronics: ["Wireless Earbuds", "Bluetooth Speaker", "Laptop", "Smartwatch"],
  fashion: ["Cotton T-Shirt", "Running Shoes", "Kurta", "Denim Jacket"],
  home: ["Bedsheet Set", "Table Lamp", "Storage Box", "Cushion Cover"],
  appliances: ["Mixer Grinder", "Electric Kettle", "Air Fryer", "Ceiling Fan"],
  beauty: ["Face Serum", "Sunscreen", "Shampoo", "Lip Balm"],
  grocery: ["Basmati Rice", "Toor Dal", "Green Tea", "Olive Oil"],
  books: ["Mystery Novel", "Exam Guide", "Cookbook", "Children Story"],
  toys: ["Building Blocks", "Puzzle", "Remote Car", "Soft Toy"],
  sports: ["Yoga Mat", "Cricket Bat", "Dumbbell", "Football"],
}

function variantsFor(category: string, baseSku: string, mrp: number, price: number) {
  if (category === "fashion") {
    const sizes = ["S", "M", "L", "XL"]
    const colors = ["Navy", "Olive"]
    return sizes.flatMap((size) =>
      colors.map((color) => ({
        sku: `${baseSku}-${size}-${color}`.toUpperCase(),
        size,
        color,
        mrpPaise: mrp,
        pricePaise: price,
        stock: 8 + ((mrp + size.length) % 20),
      })),
    )
  }
  if (category === "mobiles" || category === "electronics") {
    return ["128GB", "256GB"].map((size, i) => ({
      sku: `${baseSku}-${size}`.toUpperCase(),
      size,
      color: i === 0 ? "Black" : "Blue",
      mrpPaise: mrp + i * 200000,
      pricePaise: price + i * 150000,
      stock: 5 + i * 3,
    }))
  }
  return [
    {
      sku: baseSku.toUpperCase(),
      size: null,
      color: null,
      mrpPaise: mrp,
      pricePaise: price,
      stock: 12,
    },
  ]
}

function main() {
  const outDir = path.join(process.cwd(), "data/catalog/products")
  mkdirSync(outDir, { recursive: true })
  let productCount = 0
  let variantCount = 0

  for (const category of categories) {
    const products = []
    for (let i = 1; i <= 160; i++) {
      const noun = nouns[category][i % nouns[category].length]
      const brand = brands[(i + category.length) % brands.length]
      const sellerSlug = sellers[i % sellers.length]
      const mrp = 49900 + ((i * 3700 + category.length * 900) % 8000000)
      const price = Math.round(mrp * (0.62 + (i % 20) / 100))
      const externalId = `${category}-${String(i).padStart(3, "0")}`
      const variants = variantsFor(category, externalId, mrp, Math.min(price, mrp - 100))
      writePlaceholder(externalId, `${brand} ${noun}`, i)
      products.push({
        externalId,
        title: `${brand} ${noun} ${i}`,
        brand,
        categorySlug: category,
        sellerSlug,
        description: `${brand} ${noun} for everyday use. Sold by a Nivaan marketplace seller with INR pricing and tracked delivery.`,
        returnDays: category === "grocery" ? 2 : 7,
        codEligible: category !== "grocery",
        specs: {
          Category: category,
          Brand: brand,
          Warranty: category === "grocery" || category === "books" ? "Not applicable" : "1 year",
        },
        images: [`/media/products/${externalId}.svg`],
        variants,
      })
      productCount += 1
      variantCount += variants.length
    }
    writeFileSync(
      path.join(outDir, `${category}.json`),
      JSON.stringify({ schemaVersion: 1, source: "nivaan-seed", products }, null, 2),
    )
  }

  console.log(`Wrote ${productCount} products and ${variantCount} variants`)
}

main()
