import type { Lang } from '../i18n/messages'

const bdtEn = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
const bdtBn = new Intl.NumberFormat('bn-BD', { maximumFractionDigits: 0 })

/** Formats numbers using EN or BN digits depending on active UI language. */
export function formatNumber(amount: number, lang: Lang = 'en', decimals = 0): string {
  if (decimals > 0) {
    return new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-IN', { maximumFractionDigits: decimals }).format(amount)
  }
  return (lang === 'bn' ? bdtBn : bdtEn).format(Math.round(amount))
}

/** Formats a BDT amount as ৳3,490 / ৳৩,৪৯০ depending on active language. */
export function formatBDT(amount: number, lang: Lang = 'en'): string {
  return `৳${formatNumber(amount, lang)}`
}

export function discountPercent(price: number, compareAt?: number): number | null {
  if (!compareAt || compareAt <= price) return null
  return Math.round(((compareAt - price) / compareAt) * 100)
}

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ')
}
