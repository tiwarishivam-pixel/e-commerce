import { discountPercent, formatInr } from "@/src/server/money"

export function Price({ mrpPaise, pricePaise }: { mrpPaise: number; pricePaise: number }) {
  const off = discountPercent(mrpPaise, pricePaise)
  return (
    <div className="flex flex-wrap items-baseline gap-2">
      <span className="text-base font-bold text-[var(--nv-ink)]">{formatInr(pricePaise)}</span>
      {off > 0 && (
        <>
          <span className="text-sm text-[var(--nv-muted)] line-through">{formatInr(mrpPaise)}</span>
          <span className="text-sm font-semibold text-[var(--nv-green)]">{off}% off</span>
        </>
      )}
    </div>
  )
}
