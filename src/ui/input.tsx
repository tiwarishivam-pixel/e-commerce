import { cn } from "@/src/ui/cn"
import type { InputHTMLAttributes } from "react"

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-10 w-full rounded-[2px] border border-[var(--nv-line)] bg-white px-3 text-sm text-[var(--nv-ink)] outline-none focus:border-[var(--nv-blue)]",
        className,
      )}
      {...props}
    />
  )
}
