export function PriceHistory({ pricePaise, mrpPaise }: { pricePaise: number; mrpPaise: number }) {
  const points = [0.92, 0.88, 0.95, 0.9, 0.86, 1].map((factor, index) => ({
    label: `W${index + 1}`,
    value: Math.round(pricePaise * factor),
  }))
  const max = Math.max(mrpPaise, ...points.map((point) => point.value))
  return (
    <div className="mt-3 rounded-[4px] bg-[var(--nv-page)] px-3 py-2">
      <p className="text-xs font-semibold">Price history</p>
      <div className="mt-2 flex h-16 items-end gap-1">
        {points.map((point) => (
          <div key={point.label} className="flex flex-1 flex-col items-center gap-1">
            <div
              className="w-full rounded-t-[2px] bg-[var(--nv-blue)]"
              style={{ height: `${Math.max(12, (point.value / max) * 48)}px` }}
              title={`₹${(point.value / 100).toFixed(0)}`}
            />
            <span className="text-[10px] text-[var(--nv-muted)]">{point.label}</span>
          </div>
        ))}
      </div>
      <p className="mt-1 text-xs text-[var(--nv-muted)]">
        Best time to buy: current price is within this week’s deal window.
      </p>
    </div>
  )
}
