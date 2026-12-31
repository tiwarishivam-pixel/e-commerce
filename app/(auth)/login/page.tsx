"use client"

import { FormEvent, useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/src/ui/button"
import { Input } from "@/src/ui/input"
import { DemoLogins } from "@/src/ui/demo-logins"

export default function LoginPage() {
  const router = useRouter()
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError("")
    const form = new FormData(e.currentTarget)
    const res = await signIn("credentials", {
      email: String(form.get("email")),
      password: String(form.get("password")),
      totp: String(form.get("totp") || ""),
      redirect: false,
    })
    setLoading(false)
    if (res?.error) {
      setError("Invalid email, password, or authenticator code")
      return
    }
    await fetch("/api/cart/merge", { method: "POST" })
    router.push("/")
    router.refresh()
  }

  return (
    <div className="mx-auto my-10 grid max-w-3xl overflow-hidden rounded-[4px] bg-[var(--nv-card)] shadow md:grid-cols-[240px_1fr]">
      <div className="bg-[var(--nv-blue)] p-6 text-white">
        <h1 className="text-2xl font-bold">Login</h1>
        <p className="mt-2 text-sm text-white/90">
          Get access to orders, wishlist and recommendations.
        </p>
      </div>
      <form onSubmit={onSubmit} className="space-y-4 p-6">
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Input name="email" type="email" placeholder="Email" required />
        <Input name="password" type="password" placeholder="Password" required />
        <Input name="totp" placeholder="Authenticator code (if enabled)" />
        <Button type="submit" variant="buy" className="w-full" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </Button>
        <p className="text-sm">
          New to Nivaan?{" "}
          <Link href="/register" className="text-[var(--nv-blue)]">
            Create an account
          </Link>
        </p>
        <Link href="/forgot-password" className="block text-sm text-[var(--nv-blue)]">
          Forgot password?
        </Link>
        <DemoLogins />
      </form>
    </div>
  )
}
