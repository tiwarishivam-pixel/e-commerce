"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Eye } from "lucide-react"

const STATUS_COLORS = {
  PENDING: "bg-yellow-100 text-yellow-800",
  PROCESSING: "bg-blue-100 text-blue-800",
  SHIPPED: "bg-purple-100 text-purple-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
}

const STATUSES = ["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"]

export default function OrdersClient({ initialOrders }) {
  const [orders, setOrders] = useState(initialOrders)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [filterStatus, setFilterStatus] = useState("ALL")
  const [loading, setLoading] = useState(false)
  const [deliveryDate, setDeliveryDate] = useState("")

  const filtered =
    filterStatus === "ALL"
      ? orders
      : orders.filter((o) => o.status === filterStatus)

  async function handleStatusChange(orderId, status) {
    setLoading(true)

    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    })

    const data = await res.json()

    if (res.ok) {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data : o)))
      if (selectedOrder?.id === orderId) setSelectedOrder(data)
    } else {
      alert(data.error)
    }

    setLoading(false)
  }

  async function handleSetDelivery(orderId) {
    setLoading(true)

    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estimatedDelivery: deliveryDate }),
    })

    const data = await res.json()

    if (res.ok) {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data : o)))
      setSelectedOrder(data)
    } else {
      alert(data.error)
    }

    setLoading(false)
  }

  function openOrder(order) {
    setSelectedOrder(order)
    setDeliveryDate(
      order.estimatedDelivery
        ? new Date(order.estimatedDelivery).toISOString().split("T")[0]
        : ""
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Orders</h1>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Orders</SelectItem>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Order Detail Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        {selectedOrder && (
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                Order #{selectedOrder.id.slice(-8).toUpperCase()}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">

              {/* Customer */}
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm font-medium text-gray-500">Customer</p>
                <p className="font-semibold">{selectedOrder.user.name || "—"}</p>
                <p className="text-sm text-gray-500">{selectedOrder.user.email}</p>
              </div>

              {/* Shipping Address */}
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm font-medium text-gray-500 mb-1">
                  Shipping Address
                </p>
                {selectedOrder.address && (
                  <div className="text-sm">
                    <p>{selectedOrder.address.name}</p>
                    <p>{selectedOrder.address.line1}</p>
                    <p>
                      {selectedOrder.address.city},{" "}
                      {selectedOrder.address.state}
                    </p>
                    <p>{selectedOrder.address.pincode}</p>
                    <p>📞 {selectedOrder.address.phone}</p>
                  </div>
                )}
              </div>

              {/* Items */}
              <div>
                <p className="text-sm font-medium text-gray-500 mb-2">Items</p>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-gray-500">
                      <th className="pb-2">Product</th>
                      <th className="pb-2">Qty</th>
                      <th className="pb-2">Price</th>
                      <th className="pb-2">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.items.map((item) => (
                      <tr key={item.id} className="border-b last:border-0">
                        <td className="py-2">{item.product.name}</td>
                        <td className="py-2">{item.quantity}</td>
                        <td className="py-2">₹{item.price}</td>
                        <td className="py-2">
                          ₹{item.price * item.quantity}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Summary */}
              <div className="p-4 bg-gray-50 rounded-lg space-y-1 text-sm">
                {selectedOrder.discount && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount ({selectedOrder.discount.code})</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-base">
                  <span>Total</span>
                  <span>₹{selectedOrder.total}</span>
                </div>
              </div>

              {/* Update Status */}
              <div>
                <p className="text-sm font-medium text-gray-500 mb-2">
                  Update Status
                </p>
                <div className="flex gap-2 flex-wrap">
                  {STATUSES.map((s) => (
                    <Button
                      key={s}
                      size="sm"
                      variant={selectedOrder.status === s ? "default" : "outline"}
                      disabled={loading}
                      onClick={() => handleStatusChange(selectedOrder.id, s)}
                    >
                      {s}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Estimated Delivery */}
              <div>
                <p className="text-sm font-medium text-gray-500 mb-2">
                  Set Estimated Delivery Date
                </p>
                <div className="flex gap-2">
                  <input
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    className="border rounded-lg p-2 text-sm flex-1"
                  />
                  <Button
                    size="sm"
                    disabled={loading || !deliveryDate}
                    onClick={() => handleSetDelivery(selectedOrder.id)}
                  >
                    Save Date
                  </Button>
                </div>
                {selectedOrder.estimatedDelivery && (
                  <p className="text-xs text-green-600 mt-1">
                    ✅ Currently set to:{" "}
                    {new Date(selectedOrder.estimatedDelivery).toLocaleDateString(
                      "en-IN",
                      {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      }
                    )}
                  </p>
                )}
              </div>

            </div>
          </DialogContent>
        )}
      </Dialog>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>
            {filterStatus === "ALL" ? "All" : filterStatus} Orders (
            {filtered.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <p className="text-gray-500 text-sm">No orders found.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-gray-500">
                  <th className="pb-3">Order ID</th>
                  <th className="pb-3">Customer</th>
                  <th className="pb-3">Items</th>
                  <th className="pb-3">Total</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Est. Delivery</th>
                  <th className="pb-3">Date</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((order) => (
                  <tr key={order.id} className="border-b last:border-0">
                    <td className="py-3 font-mono text-xs">
                      #{order.id.slice(-8).toUpperCase()}
                    </td>
                    <td className="py-3">
                      <p className="font-medium">{order.user.name || "—"}</p>
                      <p className="text-xs text-gray-500">
                        {order.user.email}
                      </p>
                    </td>
                    <td className="py-3">{order.items.length} item(s)</td>
                    <td className="py-3 font-medium">₹{order.total}</td>
                    <td className="py-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[order.status]}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 text-xs text-gray-500">
                      {order.estimatedDelivery
                        ? new Date(order.estimatedDelivery).toLocaleDateString(
                            "en-IN",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            }
                          )
                        : "—"}
                    </td>
                    <td className="py-3 text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString("en-IN")}
                    </td>
                    <td className="py-3 text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openOrder(order)}
                      >
                        <Eye size={14} />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}