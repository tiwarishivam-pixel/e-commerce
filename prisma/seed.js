const { PrismaClient } = require("../src/generated/prisma")
const { PrismaPg } = require("@prisma/adapter-pg")
const { Pool } = require("pg")
const bcrypt = require("bcryptjs")
require("dotenv").config()

const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  const hashed = await bcrypt.hash("admin123", 10)

  await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      name: "Admin",
      email: "admin@example.com",
      password: hashed,
      role: "ADMIN",
    },
  })

  console.log("✅ Admin user seeded")
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())