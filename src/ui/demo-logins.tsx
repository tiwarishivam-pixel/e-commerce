"use client"

import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/src/ui/button"

export function DemoLogins() {
  const router = useRouter()

  async function login(role: "customer" | "seller" | "admin") {
    const res = await fetch("/api/demo-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    })
    const data = await res.json()
    await signIn("credentials", { email: data.email, password: data.password, redirect: false })
    await fetch("/api/cart/merge", { method: "POST" })
    router.push(role === "admin" ? "/admin" : role === "seller" ? "/seller" : "/")
    router.refresh()
  }

  return (
    <div className="mt-4 grid gap-2">
      <Button type="button" variant="outline" onClick={() => login("customer")}>
        Demo customer
      </Button>
      <Button type="button" variant="outline" onClick={() => login("seller")}>
        Demo seller
      </Button>
      <Button type="button" variant="outline" onClick={() => login("admin")}>
        Demo admin
      </Button>
    </div>
  )
}
