import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect, notFound } from "next/navigation"
import Link from "next/link"

const STATUS_COLORS = {
  PENDING: "bg-yellow-100 text-yellow-800",
  PROCESSING: "bg-blue-100 text-blue-800",
  SHIPPED: "bg-purple-100 text-purple-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
}

const STATUS_STEPS = ["PENDING", "PROCESSING", "SHIPPED", "DELIVERED"]

export default async function OrderDetailPage({ params }) {
  const { id } = await params

  const session = await getServerSession(authOptions)
  if (!session) redirect("/login")

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          product: { select: { name: true, images: true, slug: true } },
        },
      },
      discount: { select: { code: true, type: true, value: true } },
      user: { select: { name: true, email: true } },
    },
  })

  if (!order) notFound()

  if (session.user.role !== "ADMIN" && order.userId !== session.user.id) {
    notFound()
  }

  const currentStep = STATUS_STEPS.indexOf(order.status)

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">
            Order #{order.id.slice(-8).toUpperCase()}
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Placed on{" "}
            {new Date(order.createdAt).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-sm font-medium ${STATUS_COLORS[order.status]}`}
        >
          {order.status}
        </span>
      </div>

      {/* Estimated Delivery */}
      {order.estimatedDelivery && order.status !== "CANCELLED" && (
        <div className="border rounded-xl p-6 mb-6 bg-green-50 border-green-200">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📦</span>
            <div>
              <p className="font-semibold text-green-800">Estimated Delivery</p>
              <p className="text-green-700 text-lg font-bold">
                {new Date(order.estimatedDelivery).toLocaleDateString("en-IN", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Progress Tracker */}
      {order.status !== "CANCELLED" && (
        <div className="border rounded-xl p-6 mb-6">
          <h2 className="font-semibold mb-4">Order Progress</h2>
          <div className="flex items-center justify-between">
            {STATUS_STEPS.map((step, index) => (
              <div key={step} className="flex-1 flex items-center">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                      index <= currentStep
                        ? "bg-slate-900 text-white"
                        : "bg-gray-200 text-gray-500"
                    }`}
                  >
                    {index < currentStep ? "✓" : index + 1}
                  </div>
                  <p className="text-xs mt-1 text-center text-gray-500">
                    {step}
                  </p>
                </div>
                {index < STATUS_STEPS.length - 1 && (
                  <div
                    className={`flex-1 h-1 mx-2 rounded ${
                      index < currentStep ? "bg-slate-900" : "bg-gray-200"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Shipping Address */}
      <div className="border rounded-xl p-6 mb-6">
        <h2 className="font-semibold mb-3">Shipping Address</h2>
        <div className="text-sm text-gray-600 space-y-1">
          <p className="font-medium text-gray-900">{order.address.name}</p>
          <p>{order.address.line1}</p>
          <p>
            {order.address.city}, {order.address.state} —{" "}
            {order.address.pincode}
          </p>
          <p>📞 {order.address.phone}</p>
        </div>
      </div>

      {/* Items */}
      <div className="border rounded-xl p-6 mb-6">
        <h2 className="font-semibold mb-4">Items</h2>
        <div className="space-y-4">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden shrink-0">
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
              <div className="flex-1">
                <Link
                  href={`/products/${item.product.slug}`}
                  className="font-medium hover:underline"
                >
                  {item.product.name}
                </Link>
                <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold">
                  ₹{(item.price * item.quantity).toFixed(2)}
                </p>
                <p className="text-xs text-gray-500">₹{item.price} each</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Price Summary */}
      <div className="border rounded-xl p-6 mb-6 space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-500">Subtotal</span>
          <span>
            ₹
            {order.items
              .reduce((s, i) => s + i.price * i.quantity, 0)
              .toFixed(2)}
          </span>
        </div>
        {order.discount && (
          <div className="flex justify-between text-green-600">
            <span>Discount ({order.discount.code})</span>
            <span>Applied</span>
          </div>
        )}
        <div className="flex justify-between font-bold text-base border-t pt-2">
          <span>Total Paid</span>
          <span>₹{order.total.toFixed(2)}</span>
        </div>
      </div>

      <div className="flex gap-4">
        <Link
          href="/orders"
          className="flex-1 text-center border py-3 rounded-xl font-semibold hover:bg-gray-50 transition"
        >
          ← All Orders
        </Link>
        <Link
          href="/products"
          className="flex-1 text-center bg-slate-900 text-white py-3 rounded-xl font-semibold hover:bg-slate-700 transition"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  )
}