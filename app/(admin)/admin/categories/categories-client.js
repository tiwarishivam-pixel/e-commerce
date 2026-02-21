"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Pencil, Trash2, Plus } from "lucide-react"

export default function CategoriesClient({ initialCategories }) {
  const [categories, setCategories] = useState(initialCategories)
  const [open, setOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ name: "", description: "", image: "" })

  function openCreate() {
    setEditingCategory(null)
    setForm({ name: "", description: "", image: "" })
    setOpen(true)
  }

  function openEdit(category) {
    setEditingCategory(category)
    setForm({
      name: category.name,
      description: category.description || "",
      image: category.image || "",
    })
    setOpen(true)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)

    const url = editingCategory
      ? `/api/categories/${editingCategory.id}`
      : "/api/categories"
    const method = editingCategory ? "PUT" : "POST"

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })

    const data = await res.json()

    if (res.ok) {
      if (editingCategory) {
        setCategories((prev) =>
          prev.map((c) =>
            c.id === editingCategory.id ? { ...data, _count: c._count } : c
          )
        )
      } else {
        setCategories((prev) => [{ ...data, _count: { products: 0 } }, ...prev])
      }
      setOpen(false)
    } else {
      alert(data.error)
    }

    setLoading(false)
  }

  async function handleDelete(id) {
    if (!confirm("Are you sure you want to delete this category?")) return

    const res = await fetch(`/api/categories/${id}`, { method: "DELETE" })

    if (res.ok) {
      setCategories((prev) => prev.filter((c) => c.id !== id))
    } else {
      alert("Failed to delete category")
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Categories</h1>
        <Button onClick={openCreate}>
          <Plus size={16} className="mr-2" /> Add Category
        </Button>
      </div>

      {/* Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingCategory ? "Edit Category" : "New Category"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Name</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Electronics"
                required
              />
            </div>
            <div>
              <Label>Description</Label>
              <Input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Optional description"
              />
            </div>
            <div>
              <Label>Image URL</Label>
              <Input
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                placeholder="https://..."
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Saving..." : editingCategory ? "Update" : "Create"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Categories ({categories.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {categories.length === 0 ? (
            <p className="text-gray-500 text-sm">No categories yet. Create one!</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-gray-500">
                  <th className="pb-3">Name</th>
                  <th className="pb-3">Slug</th>
                  <th className="pb-3">Products</th>
                  <th className="pb-3">Description</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.id} className="border-b last:border-0">
                    <td className="py-3 font-medium">{category.name}</td>
                    <td className="py-3 text-gray-500">{category.slug}</td>
                    <td className="py-3">{category._count.products}</td>
                    <td className="py-3 text-gray-500">
                      {category.description || "—"}
                    </td>
                    <td className="py-3 flex gap-2 justify-end">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openEdit(category)}
                      >
                        <Pencil size={14} />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(category.id)}
                      >
                        <Trash2 size={14} />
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