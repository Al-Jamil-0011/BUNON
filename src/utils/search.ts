import { products } from '../data/products'
import type { Product } from '../types'

/** Simple client-side search across name, fabric, colours and collection. Replace with a search API later. */
export function searchProducts(query: string): Product[] {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
  if (!terms.length) return []
  return products.filter((p) => {
    const hay = [p.name, p.category, p.fabric, p.fit, p.sku, ...p.colors.map((c) => c.name), ...p.collectionSlugs].join(' ').toLowerCase()
    return terms.every((t) => hay.includes(t))
  })
}

export const popularSearches = ['Jacquard', 'White Panjabi', 'Linen', 'Silk Blend', 'Forest']
