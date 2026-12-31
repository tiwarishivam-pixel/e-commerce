import Link from "next/link"

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 text-white" aria-label="Nivaan home">
      <span className="relative flex h-8 w-8 items-center justify-center rounded-[4px] bg-white/15 text-lg font-bold">
        N
        <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[var(--nv-yellow)]" />
      </span>
      <span className="text-lg font-bold tracking-tight">Nivaan</span>
    </Link>
  )
}
