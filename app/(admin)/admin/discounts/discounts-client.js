"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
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
import { Pencil, Trash2, Plus } from "lucide-react"

const emptyForm = {
  code: "",
  type: "PERCENTAGE",
  value: "",
  minOrder: "",
  maxUses: "",
  expiresAt: "",
  isActive: true,
}

export default function DiscountsClient({ initialDiscounts }) {
  const [discounts, setDiscounts] = useState(initialDiscounts)
  const [open, setOpen] = useState(false)
  const [editingDiscount, setEditingDiscount] = useState(null)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState(emptyForm)

  function openCreate() {
    setEditingDiscount(null)
    setForm(emptyForm)
    setOpen(true)
  }

  function openEdit(discount) {
    setEditingDiscount(discount)
    setForm({
      code: discount.code,
      type: discount.type,
      value: discount.value,
      minOrder: discount.minOrder || "",
      maxUses: discount.maxUses || "",
      expiresAt: discount.expiresAt
        ? new Date(discount.expiresAt).toISOString().split("T")[0]
        : "",
      isActive: discount.isActive,
    })
    setOpen(true)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)

    const url = editingDiscount
      ? `/api/discounts/${editingDiscount.id}`
      : "/api/discounts"
    const method = editingDiscount ? "PUT" : "POST"

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })

    const data = await res.json()

    if (res.ok) {
      if (editingDiscount) {
        setDiscounts((prev) =>
          prev.map((d) => (d.id === editingDiscount.id ? data : d))
        )
      } else {
        setDiscounts((prev) => [data, ...prev])
      }
      setOpen(false)
    } else {
      alert(data.error)
    }

    setLoading(false)
  }

  async function handleDelete(id) {
    if (!confirm("Delete this discount?")) return

    const res = await fetch(`/api/discounts/${id}`, { method: "DELETE" })
    if (res.ok) {
      setDiscounts((prev) => prev.filter((d) => d.id !== id))
    } else {
      alert("Failed to delete discount")
    }
  }

  function isExpired(expiresAt) {
    if (!expiresAt) return false
    return new Date() > new Date(expiresAt)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Discounts</h1>
        <Button onClick={openCreate}>
          <Plus size={16} className="mr-2" /> Add Discount
        </Button>
      </div>

      {/* Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingDiscount ? "Edit Discount" : "New Discount"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Coupon Code</Label>
              <Input
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                placeholder="e.g. SAVE20"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Type</Label>
                <Select
                  value={form.type}
                  onValueChange={(val) => setForm({ ...form, type: val })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PERCENTAGE">Percentage (%)</SelectItem>
                    <SelectItem value="FLAT">Flat (₹)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Value</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={form.value}
                  onChange={(e) => setForm({ ...form, value: e.target.value })}
                  placeholder={form.type === "PERCENTAGE" ? "e.g. 20" : "e.g. 100"}
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Min Order (₹)</Label>
                <Input
                  type="number"
                  value={form.minOrder}
                  onChange={(e) => setForm({ ...form, minOrder: e.target.value })}
                  placeholder="Optional"
                />
              </div>
              <div>
                <Label>Max Uses</Label>
                <Input
                  type="number"
                  value={form.maxUses}
                  onChange={(e) => setForm({ ...form, maxUses: e.target.value })}
                  placeholder="Optional"
                />
              </div>
            </div>
            <div>
              <Label>Expires At</Label>
              <Input
                type="date"
                value={form.expiresAt}
                onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isActive"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              />
              <Label htmlFor="isActive">Active</Label>
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Saving..." : editingDiscount ? "Update" : "Create"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Discounts ({discounts.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {discounts.length === 0 ? (
            <p className="text-gray-500 text-sm">No discounts yet. Create one!</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-gray-500">
                  <th className="pb-3">Code</th>
                  <th className="pb-3">Type</th>
                  <th className="pb-3">Value</th>
                  <th className="pb-3">Uses</th>
                  <th className="pb-3">Expires</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {discounts.map((discount) => (
                  <tr key={discount.id} className="border-b last:border-0">
                    <td className="py-3 font-mono font-bold">{discount.code}</td>
                    <td className="py-3 text-gray-500">{discount.type}</td>
                    <td className="py-3">
                      {discount.type === "PERCENTAGE"
                        ? `${discount.value}%`
                        : `₹${discount.value}`}
                    </td>
                    <td className="py-3">
                      {discount.usedCount}
                      {discount.maxUses ? ` / ${discount.maxUses}` : ""}
                    </td>
                    <td className="py-3 text-gray-500">
                      {discount.expiresAt
                        ? new Date(discount.expiresAt).toLocaleDateString("en-IN")
                        : "Never"}
                    </td>
                    <td className="py-3">
                      {!discount.isActive ? (
                        <Badge variant="secondary">Inactive</Badge>
                      ) : isExpired(discount.expiresAt) ? (
                        <Badge variant="destructive">Expired</Badge>
                      ) : (
                        <Badge className="bg-green-100 text-green-800">Active</Badge>
                      )}
                    </td>
                    <td className="py-3">
                      <div className="flex gap-2 justify-end">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openEdit(discount)}
                        >
                          <Pencil size={14} />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDelete(discount.id)}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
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