import { prisma } from "../src/server/db"
import { hashPassword } from "../src/modules/identity/services/password"
import { importCatalogFromDisk } from "../src/modules/import/services/file-source"

async function upsertUser(email: string, name: string, role: "ADMIN" | "SELLER" | "CUSTOMER") {
  const passwordHash = await hashPassword("Market#2026")
  return prisma.user.upsert({
    where: { email },
    update: { passwordHash, role, emailVerifiedAt: new Date() },
    create: { name, email, passwordHash, role, emailVerifiedAt: new Date() },
  })
}

async function main() {
  await upsertUser("admin@nivaan.local", "Nivaan Admin", "ADMIN")
  await upsertUser("seller@nivaan.local", "Nivaan Seller", "SELLER")
  await upsertUser("shopper@nivaan.local", "Nivaan Shopper", "CUSTOMER")
  const reports = await importCatalogFromDisk()
  const demoSeller = await prisma.user.findUnique({ where: { email: "seller@nivaan.local" } })
  if (demoSeller) {
    await prisma.seller.updateMany({
      where: { slug: "nivaan-retail" },
      data: { userId: demoSeller.id },
    })
  }
  const variants = await prisma.productVariant.count()
  console.log(
    "Import reports",
    reports.map((r) => ({ success: r.successRows, errors: r.errorRows })),
  )
  console.log(`Catalog variants: ${variants}`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
