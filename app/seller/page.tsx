import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/src/modules/identity/services/auth-options"
import { prisma } from "@/src/server/db"
import { SellerAiTools } from "@/src/modules/sellers/ui/seller-ai-tools"

export default async function SellerPage() {
  const session = await getServerSession(authOptions)
  if (!session || (session.user.role !== "SELLER" && session.user.role !== "ADMIN"))
    redirect("/login")
  const products = await prisma.product.findMany({
    take: 12,
    orderBy: { createdAt: "desc" },
    include: { variants: true },
  })
  return (
    <div className="mx-auto max-w-[1200px] px-3 py-6">
      <h1 className="mb-4 text-2xl font-semibold">Seller dashboard</h1>
      <SellerAiTools />
      <div className="mt-4 rounded-[8px] bg-[var(--nv-card)] p-4">
        <h2 className="mb-2 font-semibold">Recent listings</h2>
        {products.map((product) => (
          <p key={product.id} className="border-b border-[var(--nv-line)] py-2 text-sm">
            {product.title} · {product.variants.length} variants
          </p>
        ))}
      </div>
    </div>
  )
}
