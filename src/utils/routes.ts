import { getCollection } from '../data/collections'
import { getProductBySlug } from '../data/products'

const TAB_ROOTS = new Set(['/', '/shop', '/search', '/wishlist', '/account'])

export function isTabRoot(pathname: string): boolean {
  return TAB_ROOTS.has(pathname)
}

export function getTabKey(pathname: string): string | null {
  if (pathname === '/') return '/'
  if (pathname === '/shop') return '/shop'
  if (pathname === '/search') return '/search'
  if (pathname === '/wishlist') return '/wishlist'
  if (pathname === '/account') return '/account'
  return null
}

export function getMobilePageTitle(pathname: string): string | null {
  if (pathname === '/') return null // renders BUNON Wordmark
  if (pathname === '/shop') return 'Shop'
  if (pathname.startsWith('/shop/')) {
    const cat = pathname.slice('/shop/'.length)
    return cat ? cat.charAt(0).toUpperCase() + cat.slice(1) : 'Shop'
  }
  if (pathname === '/collections') return 'Collections'
  if (pathname.startsWith('/collections/')) {
    const slug = pathname.slice('/collections/'.length)
    if (slug === 'new-arrivals') return 'New Arrivals'
    return getCollection(slug)?.name ?? 'Collection'
  }
  if (pathname.startsWith('/product/')) {
    const slug = pathname.slice('/product/'.length)
    return getProductBySlug(slug)?.name ?? 'Product'
  }
  if (pathname === '/search') return 'Search'
  if (pathname === '/wishlist') return 'Wishlist'
  if (pathname === '/cart') return 'Your Bag'
  if (pathname === '/checkout') return 'Checkout'
  if (pathname === '/account') return 'Account'
  if (pathname === '/our-story') return 'Our Story'
  if (pathname === '/contact') return 'Contact'
  if (pathname === '/faq') return 'FAQ'
  if (pathname === '/shipping') return 'Shipping'
  if (pathname === '/returns') return 'Returns & Exchange'
  if (pathname === '/privacy') return 'Privacy Policy'
  if (pathname === '/terms') return 'Terms & Conditions'
  if (pathname === '/design-system') return 'Design System'
  return 'BUNON'
}

export function getBackFallbackRoute(pathname: string): string {
  if (pathname.startsWith('/product/')) return '/shop'
  if (pathname.startsWith('/collections/')) return '/collections'
  if (pathname.startsWith('/shop/')) return '/shop'
  if (pathname === '/checkout') return '/cart'
  if (pathname === '/cart') return '/shop'
  return '/'
}
