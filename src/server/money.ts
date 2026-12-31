/** Money is stored as integer paise so totals never pick up float rounding. */
export function formatInr(paise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(paise / 100)
}

export function discountPercent(mrpPaise: number, pricePaise: number) {
  if (mrpPaise <= 0 || pricePaise >= mrpPaise) return 0
  return Math.round(((mrpPaise - pricePaise) / mrpPaise) * 100)
}
