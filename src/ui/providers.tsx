"use client"

import { SessionProvider } from "next-auth/react"

export function Providers({ children }: { children: React.ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>
}

export function ThemeToggle() {
  return (
    <button
      type="button"
      className="text-xs text-white/90"
      onClick={() => {
        const next = !document.documentElement.classList.contains("dark")
        document.documentElement.classList.toggle("dark", next)
        localStorage.setItem("nivaan-theme", next ? "dark" : "light")
      }}
    >
      Theme
    </button>
  )
}
