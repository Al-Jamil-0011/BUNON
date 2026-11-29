import type { Fabric, Product, Size } from '../types'

export const colorFamilies = [
  { id: 'ivory', label: 'Ivory & White', colors: ['ivory', 'white', 'pearl'], hex: '#EFE8DA' },
  { id: 'sand', label: 'Sand & Earth', colors: ['sand', 'stone', 'mustard', 'saffron', 'brass'], hex: '#D6C3A3' },
  { id: 'forest', label: 'Forest & Olive', colors: ['forest', 'olive'], hex: '#183B32' },
  { id: 'red', label: 'Maroon', colors: ['maroon'], hex: '#5A1E24' },
  { id: 'blue', label: 'Blue', colors: ['mist', 'midnight'], hex: '#A9B7BF' },
  { id: 'charcoal', label: 'Charcoal & Black', colors: ['charcoal', 'ink'], hex: '#2A2C2B' },
] as const

export const priceRanges = [
  { id: 'u3500', label: 'Under ৳3,500', min: 0, max: 3499 },
  { id: '3500-5000', label: '৳3,500 – ৳5,000', min: 3500, max: 5000 },
  { id: '5000-7000', label: '৳5,000 – ৳7,000', min: 5000, max: 7000 },
  { id: 'o7000', label: 'Over ৳7,000', min: 7001, max: Infinity },
] as const

export const allSizes: Size[] = ['S', 'M', 'L', 'XL', 'XXL']
export const allFabrics: Fabric[] = ['Cotton', 'Linen Blend', 'Khadi', 'Jacquard', 'Silk Blend']

export const sortOptions = [
  { id: 'featured', label: 'Featured' },
  { id: 'newest', label: 'Newest' },
  { id: 'discount-desc', label: 'Discount: high to low' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
] as const

export type FilterState = {
  fabric: string[]
  color: string[]
  size: string[]
  price: string[]
  inStock: boolean
  onOffer: boolean
  sort: string
}

const list = (p: URLSearchParams, k: string) => (p.get(k) ? p.get(k)!.split(',').filter(Boolean) : [])

export function readFilters(p: URLSearchParams): FilterState {
  return {
    fabric: list(p, 'fabric'),
    color: list(p, 'color'),
    size: list(p, 'size'),
    price: list(p, 'price'),
    inStock: p.get('stock') === '1',
    onOffer: p.get('offer') === '1',
    sort: p.get('sort') ?? 'featured',
  }
}

export function writeFilters(f: FilterState, keep?: URLSearchParams): URLSearchParams {
  const p = new URLSearchParams()
  if (keep?.get('q')) p.set('q', keep.get('q')!)
  if (f.fabric.length) p.set('fabric', f.fabric.join(','))
  if (f.color.length) p.set('color', f.color.join(','))
  if (f.size.length) p.set('size', f.size.join(','))
  if (f.price.length) p.set('price', f.price.join(','))
  if (f.inStock) p.set('stock', '1')
  if (f.onOffer) p.set('offer', '1')
  if (f.sort !== 'featured') p.set('sort', f.sort)
  return p
}

export const activeFilterCount = (f: FilterState) =>
  f.fabric.length + f.color.length + f.size.length + f.price.length + (f.inStock ? 1 : 0) + (f.onOffer ? 1 : 0)

export function matches(p: Product, f: FilterState, ignore?: keyof FilterState): boolean {
  if (ignore !== 'fabric' && f.fabric.length && !f.fabric.includes(p.fabric)) return false
  if (ignore !== 'color' && f.color.length) {
    const ids = colorFamilies.filter((c) => f.color.includes(c.id)).flatMap((c) => c.colors as readonly string[])
    if (!p.colors.some((c) => ids.includes(c.id))) return false
  }
  if (ignore !== 'size' && f.size.length) {
    const available = p.sizes.filter((s) => !(p.unavailableSizes ?? []).includes(s))
    if (!f.size.some((s) => available.includes(s as Size))) return false
  }
  if (ignore !== 'price' && f.price.length) {
    const ranges = priceRanges.filter((r) => f.price.includes(r.id))
    if (!ranges.some((r) => p.price >= r.min && p.price <= r.max)) return false
  }
  if (ignore !== 'inStock' && f.inStock && !p.inStock) return false
  if (ignore !== 'onOffer' && f.onOffer && !(p.compareAtPrice && p.compareAtPrice > p.price)) return false
  return true
}

export function applyFilters(items: Product[], f: FilterState): Product[] {
  const out = items.filter((p) => matches(p, f))
  switch (f.sort) {
    case 'newest': return [...out].sort((a, b) => b.addedAt.localeCompare(a.addedAt))
    case 'discount-desc':
      return [...out].sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0) || Number(b.inStock) - Number(a.inStock))
    case 'price-asc': return [...out].sort((a, b) => a.price - b.price)
    case 'price-desc': return [...out].sort((a, b) => b.price - a.price)
    default: return [...out].sort((a, b) => Number(b.inStock) - Number(a.inStock))
  }
}
