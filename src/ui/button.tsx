import { cn } from "@/src/ui/cn"
import type { ButtonHTMLAttributes } from "react"

type Variant = "cart" | "buy" | "blue" | "ghost" | "outline"

const styles: Record<Variant, string> = {
  cart: "bg-[var(--nv-cart)] text-[var(--nv-ink)] hover:bg-[var(--nv-cart-hover)] border border-[#f0c000]",
  buy: "bg-[var(--nv-buy)] text-white hover:bg-[var(--nv-buy-hover)]",
  blue: "bg-[var(--nv-blue)] text-white hover:bg-[var(--nv-blue-dark)]",
  ghost: "bg-transparent text-[var(--nv-blue)] hover:bg-black/5",
  outline: "bg-white text-[var(--nv-ink)] border border-[var(--nv-line)] hover:bg-[var(--nv-page)]",
}

export function Button({
  variant = "blue",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      className={cn(
        "inline-flex h-10 items-center justify-center rounded-[4px] px-4 text-sm font-semibold disabled:opacity-50",
        styles[variant],
        className,
      )}
      {...props}
    />
  )
}
