"use client"

import { FormEvent, Suspense, useState } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Button } from "@/src/ui/button"
import { Input } from "@/src/ui/input"

function ResetForm() {
  const params = useSearchParams()
  const router = useRouter()
  const [error, setError] = useState("")

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const res = await fetch("/api/auth/reset/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: params.get("token"), password: form.get("password") }),
    })
    if (!res.ok) {
      setError("Reset link is invalid or expired")
      return
    }
    router.push("/login")
  }

  return (
    <div className="mx-auto my-10 max-w-md rounded-[4px] bg-[var(--nv-card)] p-6 shadow">
      <h1 className="mb-4 text-2xl font-bold">Reset password</h1>
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
      <form onSubmit={onSubmit} className="space-y-3">
        <Input name="password" type="password" placeholder="New password" required />
        <Button type="submit" variant="buy" className="w-full">
          Update password
        </Button>
      </form>
    </div>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetForm />
    </Suspense>
  )
}
