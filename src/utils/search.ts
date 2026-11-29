import { products } from '../data/products'
import { localizedSearchTokens } from '../i18n/catalog'
import type { Product } from '../types'

/** Client-side search across name, fabric, colours and collection in both English and Bangla. */
export function searchProducts(query: string): Product[] {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
  if (!terms.length) return []
  return products.filter((p) => {
    const hay = [
      p.name,
      p.category,
      p.fabric,
      p.fit,
      p.sku,
      ...p.colors.map((c) => c.name),
      ...p.collectionSlugs,
      localizedSearchTokens(p),
    ].join(' ').toLowerCase()
    return terms.every((t) => hay.includes(t))
  })
}

export const popularSearches = ['Jacquard', 'White Panjabi', 'Linen', 'Silk Blend', 'Forest']
