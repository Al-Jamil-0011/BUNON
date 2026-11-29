const bdt = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })

/** Formats a BDT amount as ৳3,490 (Bangladeshi digit grouping, e.g. ৳1,25,000). */
export function formatBDT(amount: number): string {
  return `৳${bdt.format(Math.round(amount))}`
}

export function discountPercent(price: number, compareAt?: number): number | null {
  if (!compareAt || compareAt <= price) return null
  return Math.round(((compareAt - price) / compareAt) * 100)
}

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ')
}
