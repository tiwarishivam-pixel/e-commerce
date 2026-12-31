import { prisma } from "../src/server/db"
import { hashPassword } from "../src/modules/identity/services/password"

async function main() {
  const passwordHash = await hashPassword("Market#2026")
  await prisma.user.upsert({
    where: { email: "admin@nivaan.local" },
    update: { passwordHash, role: "ADMIN", emailVerifiedAt: new Date() },
    create: {
      name: "Nivaan Admin",
      email: "admin@nivaan.local",
      passwordHash,
      role: "ADMIN",
      emailVerifiedAt: new Date(),
    },
  })
  console.log("Seeded admin@nivaan.local / Market#2026")
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
