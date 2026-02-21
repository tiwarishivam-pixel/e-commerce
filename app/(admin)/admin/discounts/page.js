import { prisma } from "@/lib/prisma"
import DiscountsClient from "./discounts-client"

export default async function DiscountsPage() {
  const discounts = await prisma.discount.findMany({
    orderBy: { createdAt: "desc" },
  })
  return <DiscountsClient initialDiscounts={discounts} />
}