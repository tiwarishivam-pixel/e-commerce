import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import Link from "next/link"

const STATUS_COLORS = {
  PENDING: "bg-yellow-100 text-yellow-800",
  PROCESSING: "bg-blue-100 text-blue-800",
  SHIPPED: "bg-purple-100 text-purple-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
}

export default async function OrdersPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect("/login")

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      items: {
        include: {
          product: { select: { name: true, images: true } },
        },
      },
      discount: { select: { code: true } },
    },
  })

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-8">My Orders</h1>

      {orders.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p className="text-lg mb-4">You haven't placed any orders yet.</p>
          <Link
            href="/products"
            className="bg-slate-900 text-white px-6 py-3 rounded-xl font-semibold"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="block border rounded-xl p-6 hover:shadow-md transition"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-mono text-sm text-gray-500">
                    #{order.id.slice(-8).toUpperCase()}
                  </p>
                  <p className="text-sm text-gray-500">
                    {new Date(order.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <div className="text-right">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[order.status]}`}
                  >
                    {order.status}
                  </span>
                  <p className="font-bold mt-1">₹{order.total}</p>
                </div>
              </div>

              {/* Estimated Delivery */}
              {order.estimatedDelivery &&
                order.status !== "DELIVERED" &&
                order.status !== "CANCELLED" && (
                  <div className="flex items-center gap-2 mb-3 text-green-700 bg-green-50 rounded-lg px-3 py-2">
                    <span>📦</span>
                    <p className="text-xs font-medium">
                      Est. delivery:{" "}
                      {new Date(order.estimatedDelivery).toLocaleDateString(
                        "en-IN",
                        {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        }
                      )}
                    </p>
                  </div>
                )}

              {/* Items preview */}
              <div className="flex gap-2 overflow-hidden">
                {order.items.slice(0, 4).map((item) => (
                  <div
                    key={item.id}
                    className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden shrink-0"
                  >
                    {item.product.images?.[0] ? (
                      <img
                        src={item.product.images[0]}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                        No Img
                      </div>
                    )}
                  </div>
                ))}
                {order.items.length > 4 && (
                  <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center text-xs text-gray-500">
                    +{order.items.length - 4}
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}