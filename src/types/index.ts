export type ImageAsset = {
  /** Public URL (local file under /public or a CDN URL). */
  src: string
  /** Optional responsive candidates, e.g. "a.jpg 800w, b.jpg 1600w". */
  srcSet?: string
  alt: string
  /** CSS object-position — keeps the subject in frame when cropped. */
  position?: string
  width?: number
  height?: number
  credit?: { name: string; url: string; source: string }
}

export type ColorOption = {
  id: string
  name: string
  hex: string
}

export type Size = 'S' | 'M' | 'L' | 'XL' | 'XXL'

export type Fabric = 'Cotton' | 'Linen Blend' | 'Jacquard' | 'Silk Blend' | 'Khadi'

export type ProductBadge = 'New Arrival' | 'Signature' | 'Limited' | 'Festive Edit'

export type PromotionType = 'announcement' | 'popup' | 'banner' | 'collectionOffer' | 'coupon' | 'flashSale'

export type Promotion = {
  id: string
  type: PromotionType
  title_en: string
  title_bn: string
  subtitle_en: string
  subtitle_bn: string
  code?: string
  discountType: 'percent' | 'flat'
  value: number
  minOrder?: number
  startsAt: string
  endsAt: string
  image?: ImageAsset
  ctaLabel_en: string
  ctaLabel_bn: string
  ctaLink: string
  active: boolean
  priority: number
  targetCollection?: string
  /** Dashboard promo scope — which cart lines the code discounts. */
  scope?: 'all' | 'category' | 'collection' | 'products'
  scopeCategories?: string[]
  scopeCollections?: string[]
  scopeProducts?: string[]
  showOnOffers?: boolean
}

export type StoreSettings = {
  freeDeliveryThreshold: number
  deliveryInsideDhaka: number
  deliveryOutsideDhaka: number
  deliveryExpress: number
  bundleMinQty: number
  bundleDiscountPercent: number
}

export type Product = {
  id: string
  slug: string
  sku: string
  name: string
  category: string
  categorySlug: string
  collectionSlugs: string[]
  /** Selling price in BDT. */
  price: number
  /** Original price in BDT — only set when a genuine markdown exists. */
  compareAtPrice?: number
  /** Derived markdown percentage when compareAtPrice > price. */
  discountPercent?: number
  /** ISO end timestamp for flash / limited-time product offers. */
  offerEndsAt?: string
  /** Optional low-stock scarcity callout for a specific size. */
  lowStockNote?: { size: Size; left: number }
  colors: ColorOption[]
  sizes: Size[]
  /** Sizes currently out of stock (demo inventory). */
  unavailableSizes?: Size[]
  fabric: Fabric
  fit: string
  badge?: ProductBadge
  isNew?: boolean
  inStock: boolean
  images: ImageAsset[]
  shortDescription: string
  description: string
  care: string[]
  /** ISO date — used for "newest" sorting. */
  addedAt: string
  /** Per-product questions & answers edited in the dashboard. */
  faq?: Array<{ q_en?: string; q_bn?: string; a_en?: string; a_bn?: string }>
}

export type Collection = {
  slug: string
  name: string
  kicker: string
  description: string
  image: ImageAsset
  /** Show on the home page "Featured collections" grid. */
  showHome?: boolean
}

export type CartLine = {
  key: string
  productId: string
  color: string
  size: Size
  quantity: number
}

export type NavLink = { label: string; href: string }
export type NavGroup = { title: string; links: NavLink[] }
export type NavItem = {
  label: string
  href: string
  mega?: { groups: NavGroup[]; feature?: { title: string; caption: string; href: string; imageKey: string } }
}

export type Review = {
  id: string
  productId: string
  orderId: string
  customerName: string
  district?: string
  rating: 1 | 2 | 3 | 4 | 5
  title?: string
  body: string
  sizeBought?: Size
  fit?: 'small' | 'true' | 'large'
  photos?: ImageAsset[]
  lang: 'en' | 'bn'
  status: 'pending' | 'approved' | 'rejected'
  createdAt: string
  adminReply?: { body: string; createdAt: string }
}
