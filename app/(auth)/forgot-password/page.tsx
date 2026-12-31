"use client"

import { FormEvent, useState } from "react"
import { Button } from "@/src/ui/button"
import { Input } from "@/src/ui/input"

export default function ForgotPasswordPage() {
  const [done, setDone] = useState(false)

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    await fetch("/api/auth/reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: form.get("email") }),
    })
    setDone(true)
  }

  return (
    <div className="mx-auto my-10 max-w-md rounded-[4px] bg-[var(--nv-card)] p-6 shadow">
      <h1 className="mb-4 text-2xl font-bold">Forgot password</h1>
      {done ? (
        <p className="text-sm">
          If that email exists, a reset link was sent to the sandbox mailbox.
        </p>
      ) : (
        <form onSubmit={onSubmit} className="space-y-3">
          <Input name="email" type="email" placeholder="Email" required />
          <Button type="submit" variant="buy" className="w-full">
            Send reset link
          </Button>
        </form>
      )}
    </div>
  )
}
