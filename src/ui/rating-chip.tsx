export function RatingChip({ value, count }: { value: number; count?: number }) {
  if (!value) return null
  return (
    <span className="inline-flex items-center gap-1">
      <span className="inline-flex h-[19px] items-center rounded-[3px] bg-[var(--nv-green)] px-1.5 text-[12px] font-semibold text-white">
        {value.toFixed(1)} ★
      </span>
      {typeof count === "number" && (
        <span className="text-xs text-[var(--nv-muted)]">({count.toLocaleString("en-IN")})</span>
      )}
    </span>
  )
}
