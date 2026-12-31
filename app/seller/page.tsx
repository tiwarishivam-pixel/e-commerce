import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { authOptions } from "@/src/modules/identity/services/auth-options"
import { prisma } from "@/src/server/db"
import {
  getSellerForUser,
  listSellerOrders,
  listSellerProducts,
} from "@/src/modules/sellers/services/seller"
import { SellerAiTools } from "@/src/modules/sellers/ui/seller-ai-tools"
import { SellerStockForm } from "@/src/modules/sellers/ui/seller-stock-form"
import { formatInr } from "@/src/server/money"

export default async function SellerPage() {
  const session = await getServerSession(authOptions)
  if (!session || (session.user.role !== "SELLER" && session.user.role !== "ADMIN")) {
    redirect("/login")
  }
  const seller = await getSellerForUser(session.user.id, session.user.email)
  const products = seller
    ? await listSellerProducts(seller.id)
    : session.user.role === "ADMIN"
      ? await prisma.product.findMany({
          take: 20,
          orderBy: { updatedAt: "desc" },
          include: { variants: true },
        })
      : []
  const orders = seller ? await listSellerOrders(seller.id) : []

  return (
    <div className="mx-auto max-w-[1200px] px-3 py-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{seller ? seller.storeName : "Seller dashboard"}</h1>
        <Link href="/seller/import" className="text-sm text-[var(--nv-blue)]">
          Import catalog JSON
        </Link>
      </div>
      <SellerAiTools />
      <div className="mt-4 rounded-[8px] bg-[var(--nv-card)] p-4">
        <h2 className="mb-2 font-semibold">Your listings</h2>
        {products.map((product) => (
          <div key={product.id} className="border-b border-[var(--nv-line)] py-2 text-sm">
            <p>
              {product.title} · {product.variants.length} variants
            </p>
            {product.variants[0] && seller && (
              <SellerStockForm
                variantId={product.variants[0].id}
                stock={product.variants[0].stock}
              />
            )}
          </div>
        ))}
        {products.length === 0 && (
          <p className="text-sm text-[var(--nv-muted)]">No listings for this seller yet.</p>
        )}
      </div>
      <div className="mt-4 rounded-[8px] bg-[var(--nv-card)] p-4">
        <h2 className="mb-2 font-semibold">Orders for your store</h2>
        {orders.map((item) => (
          <p key={item.id} className="border-b border-[var(--nv-line)] py-2 text-sm">
            {item.title} × {item.quantity} · {formatInr(item.pricePaise)} · {item.order.status}
          </p>
        ))}
      </div>
    </div>
  )
}
