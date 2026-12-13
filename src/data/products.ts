import type { ColorOption, Product, Size } from '../types'
import { productPhotos } from './images'
import { withDerivedDiscount } from './promotions'

/**
 * DEMO PRODUCT CATALOGUE.
 * Names, prices, SKUs and descriptions are illustrative sample data for the
 * frontend demo. `compareAtPrice` is only set where a markdown is modelled;
 * replace with real catalogue data from the backend in the next phase.
 *
 * DASHBOARD TARGET SHAPE (API migration):
 * Product: { name_en, name_bn, short_en, short_bn, description_en, description_bn,
 *            category_en, category_bn, badge_en?, badge_bn?, care_en, care_bn, ... }
 */

export const colors = {
  ivory: { id: 'ivory', name: 'Ivory', hex: '#EFE8DA' },
  white: { id: 'white', name: 'White', hex: '#FAF9F6' },
  sand: { id: 'sand', name: 'Sand', hex: '#D6C3A3' },
  stone: { id: 'stone', name: 'Stone Grey', hex: '#A9A69E' },
  forest: { id: 'forest', name: 'Forest', hex: '#183B32' },
  olive: { id: 'olive', name: 'Olive', hex: '#6B6A45' },
  charcoal: { id: 'charcoal', name: 'Charcoal', hex: '#3A3B3A' },
  ink: { id: 'ink', name: 'Ink Black', hex: '#171A18' },
  midnight: { id: 'midnight', name: 'Midnight', hex: '#1E2633' },
  brass: { id: 'brass', name: 'Antique Brass', hex: '#B59A70' },
  maroon: { id: 'maroon', name: 'Maroon', hex: '#5A1E24' },
  mustard: { id: 'mustard', name: 'Mustard', hex: '#C9A13B' },
  pearl: { id: 'pearl', name: 'Pearl White', hex: '#F2EFE8' },
  saffron: { id: 'saffron', name: 'Saffron', hex: '#D9822B' },
  mist: { id: 'mist', name: 'Mist Blue', hex: '#A9B7BF' },
} satisfies Record<string, ColorOption>

const ALL: Size[] = ['S', 'M', 'L', 'XL', 'XXL']
const care = {
  cotton: ['Gentle machine wash, cold', 'Wash dark colours separately', 'Dry in shade', 'Warm iron on reverse'],
  linen: ['Hand wash or gentle cycle, cold', 'Do not wring', 'Dry flat in shade', 'Iron while slightly damp'],
  silk: ['Dry clean recommended', 'Store on a padded hanger', 'Steam to refresh', 'Keep away from perfume'],
  jacquard: ['Dry clean recommended', 'Iron on reverse, low heat', 'Store folded in breathable cover'],
}

/** Care instructions by fabric (used for products created in the dashboard). */
export function careFor(fabric: string): string[] {
  if (fabric === 'Linen Blend') return care.linen
  if (fabric === 'Silk Blend') return care.silk
  if (fabric === 'Jacquard') return care.jacquard
  return care.cotton
}

const rawProducts: Product[] = [
  {
    id: 'p01', slug: 'ivory-jacquard-panjabi', sku: 'BN-PJ-JQ-001',
    name: 'Ivory Jacquard Panjabi', category: 'Panjabi', categorySlug: 'panjabi',
    collectionSlugs: ['festive', 'signature', 'new-arrivals'],
    price: 5890, colors: [colors.ivory, colors.sand], sizes: ALL, unavailableSizes: ['XXL'],
    fabric: 'Jacquard', fit: 'Regular fit', badge: 'Festive Edit', isNew: true, inStock: true,
    lowStockNote: { size: 'L', left: 3 },
    images: productPhotos.ivoryJacquard,
    shortDescription: 'A tonal woven jacquard with a soft sheen, finished with a clean band collar.',
    description: 'Cut in a tonal jacquard that catches the light without shouting, this Panjabi pairs a refined band collar with a concealed placket. Designed for evening gatherings and festive mornings alike.',
    care: care.jacquard, addedAt: '2026-11-20',
  },
  {
    id: 'p02', slug: 'maroon-silk-blend-panjabi', sku: 'BN-PJ-SB-002',
    name: 'Maroon Silk-Blend Panjabi', category: 'Panjabi', categorySlug: 'panjabi',
    collectionSlugs: ['signature', 'festive'],
    price: 6490, compareAtPrice: 7490, offerEndsAt: '2026-12-02T23:59:59+06:00',
    lowStockNote: { size: 'L', left: 3 },
    colors: [colors.maroon, colors.forest], sizes: ALL,
    fabric: 'Silk Blend', fit: 'Tailored fit', badge: 'Signature', inStock: true,
    images: productPhotos.maroonSilk,
    shortDescription: 'Deep maroon silk blend with tonal embroidery and a fluid drape.',
    description: 'A rich maroon silk blend with tonal embroidery at the placket. A slightly tailored body, side slits and tonal buttons keep the silhouette clean and modern.',
    care: care.silk, addedAt: '2026-10-28',
  },
  {
    id: 'p03', slug: 'sand-linen-panjabi', sku: 'BN-PJ-LN-003',
    name: 'Sand Linen-Blend Panjabi', category: 'Panjabi', categorySlug: 'panjabi',
    collectionSlugs: ['everyday', 'new-arrivals'],
    price: 4290, colors: [colors.sand, colors.ivory, colors.stone], sizes: ALL,
    fabric: 'Linen Blend', fit: 'Relaxed fit', badge: 'New Arrival', isNew: true, inStock: true,
    images: productPhotos.sandLinen,
    shortDescription: 'Breathable linen blend in a warm sand tone with a relaxed cut.',
    description: 'A breathable linen blend with natural slub texture. Relaxed through the body with a slightly shorter length for everyday wear.',
    care: care.linen, addedAt: '2026-11-24',
  },
  {
    id: 'p04', slug: 'charcoal-cotton-panjabi', sku: 'BN-PJ-CT-004',
    name: 'Charcoal Cotton Panjabi', category: 'Panjabi', categorySlug: 'panjabi',
    collectionSlugs: ['everyday'],
    price: 3490, colors: [colors.charcoal, colors.white, colors.olive], sizes: ALL,
    fabric: 'Cotton', fit: 'Regular fit', inStock: true,
    images: productPhotos.charcoalCotton,
    shortDescription: 'A dependable cotton Panjabi in a deep charcoal.',
    description: 'Soft, mid-weight cotton in a versatile charcoal. The everyday Panjabi, refined — clean collar, neat placket and a length that works with trousers or pajama.',
    care: care.cotton, addedAt: '2026-09-15',
  },
  {
    id: 'p05', slug: 'off-white-khadi-panjabi', sku: 'BN-PJ-KH-005',
    name: 'Off-White Khadi Panjabi', category: 'Panjabi', categorySlug: 'panjabi',
    collectionSlugs: ['everyday'],
    price: 3990, compareAtPrice: 4500, colors: [colors.ivory], sizes: ALL, unavailableSizes: ['S'],
    fabric: 'Khadi', fit: 'Relaxed fit', inStock: true,
    images: productPhotos.khadi,
    shortDescription: 'Textured khadi with an honest, lived-in hand feel.',
    description: 'A textured khadi with natural irregularities that give every piece its own character. Relaxed, breathable and easy to style.',
    care: care.cotton, addedAt: '2026-08-02',
  },
  {
    id: 'p06', slug: 'mustard-textured-panjabi', sku: 'BN-PJ-CT-006',
    name: 'Mustard Textured Panjabi', category: 'Panjabi', categorySlug: 'panjabi',
    collectionSlugs: ['everyday', 'new-arrivals'],
    price: 3790, colors: [colors.mustard, colors.olive], sizes: ALL,
    fabric: 'Cotton', fit: 'Regular fit', badge: 'New Arrival', isNew: true, inStock: true,
    images: productPhotos.mustard,
    shortDescription: 'Dobby-textured cotton in a warm, muted mustard.',
    description: 'A subtle dobby texture adds depth to this warm mustard cotton. Finished with a narrow band collar and contrast-free stitching.',
    care: care.cotton, addedAt: '2026-11-18',
  },
  {
    id: 'p07', slug: 'midnight-jacquard-panjabi', sku: 'BN-PJ-JQ-007',
    name: 'Midnight Jacquard Panjabi', category: 'Panjabi', categorySlug: 'panjabi',
    collectionSlugs: ['festive', 'signature'],
    price: 5290, compareAtPrice: 6290, offerEndsAt: '2026-12-01T23:59:59+06:00',
    colors: [colors.midnight, colors.forest], sizes: ['M', 'L', 'XL', 'XXL'],
    fabric: 'Jacquard', fit: 'Tailored fit', inStock: true,
    images: productPhotos.midnight,
    shortDescription: 'A deep midnight jacquard for evening occasions.',
    description: 'Woven with a quiet geometric motif in deep midnight. Tailored through the body for a sharp evening silhouette.',
    care: care.jacquard, addedAt: '2026-10-10',
  },
  {
    id: 'p08', slug: 'pearl-linen-blend-panjabi', sku: 'BN-PJ-LN-008',
    name: 'Pearl Linen-Blend Panjabi', category: 'Panjabi', categorySlug: 'panjabi',
    collectionSlugs: ['everyday'],
    price: 4490, compareAtPrice: 5200, colors: [colors.pearl, colors.stone], sizes: ALL,
    fabric: 'Linen Blend', fit: 'Regular fit', inStock: true,
    images: productPhotos.pearlLinen,
    shortDescription: 'A crisp pearl-white linen blend for warm days.',
    description: 'A crisp linen blend in soft pearl white. Light enough for warm afternoons, structured enough for occasions.',
    care: care.linen, addedAt: '2026-07-21',
  },
  {
    id: 'p09', slug: 'classic-white-cotton-panjabi', sku: 'BN-PJ-CT-009',
    name: 'Classic White Cotton Panjabi', category: 'Panjabi', categorySlug: 'panjabi',
    collectionSlugs: ['everyday'],
    price: 2990, colors: [colors.white, colors.ivory], sizes: ALL,
    fabric: 'Cotton', fit: 'Regular fit', inStock: true,
    images: productPhotos.white,
    shortDescription: 'The essential white Panjabi, refined.',
    description: 'Fine cotton in clean white — the foundation of every wardrobe. A measured length and neat collar make it endlessly versatile.',
    care: care.cotton, addedAt: '2026-06-30',
  },
  {
    id: 'p10', slug: 'saffron-embroidered-panjabi', sku: 'BN-PJ-SB-010',
    name: 'Saffron Embroidered Panjabi', category: 'Panjabi', categorySlug: 'panjabi',
    collectionSlugs: ['signature', 'festive', 'new-arrivals'],
    price: 6790, compareAtPrice: 7990, lowStockNote: { size: 'M', left: 2 },
    colors: [colors.saffron, colors.brass], sizes: ALL,
    fabric: 'Silk Blend', fit: 'Tailored fit', badge: 'Signature', isNew: true, inStock: true,
    images: productPhotos.saffron,
    shortDescription: 'A warm saffron silk blend with tonal embroidery.',
    description: 'A warm saffron silk blend with tonal embroidery that reads as quietly celebratory. Tailored body, tonal buttons and a softly structured collar.',
    care: care.silk, addedAt: '2026-11-26',
  },
  {
    id: 'p11', slug: 'ink-black-panjabi', sku: 'BN-PJ-CT-011',
    name: 'Ink Black Panjabi', category: 'Panjabi', categorySlug: 'panjabi',
    collectionSlugs: ['everyday', 'new-arrivals'],
    price: 3190, compareAtPrice: 3690, colors: [colors.ink, colors.charcoal], sizes: ALL,
    fabric: 'Cotton', fit: 'Slim fit', isNew: true, badge: 'New Arrival', inStock: true,
    images: productPhotos.ink,
    shortDescription: 'Deep ink cotton with a slimmer, modern line.',
    description: 'A deep ink-black cotton cut slimmer through the body and sleeve for a contemporary line.',
    care: care.cotton, addedAt: '2026-11-22',
  },
  {
    id: 'p12', slug: 'mist-blue-linen-panjabi', sku: 'BN-PJ-LN-012',
    name: 'Mist Blue Linen Panjabi', category: 'Panjabi', categorySlug: 'panjabi',
    collectionSlugs: ['everyday'],
    price: 4190, colors: [colors.mist, colors.white], sizes: ['S', 'M', 'L', 'XL'],
    fabric: 'Linen Blend', fit: 'Relaxed fit', inStock: false,
    images: productPhotos.mist,
    shortDescription: 'Soft mist-blue linen for slow mornings.',
    description: 'A soft, washed linen blend in a pale mist blue. Relaxed and breathable.',
    care: care.linen, addedAt: '2026-09-01',
  },
]

export const products: Product[] = rawProducts.map(withDerivedDiscount)

export const getProductBySlug = (slug: string) => products.find((p) => p.slug === slug)
export const getProductById = (id: string) => products.find((p) => p.id === id)
export const newArrivals = () => [...products].filter((p) => p.isNew).sort((a, b) => b.addedAt.localeCompare(a.addedAt))
export const productsInCollection = (slug: string) =>
  slug === 'new-arrivals' ? newArrivals() : products.filter((p) => p.collectionSlugs.includes(slug))
