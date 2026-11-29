import { getCollection } from '../data/collections'
import { getProductBySlug } from '../data/products'
import { localizeCategory, localizeCollection, localizeProduct } from '../i18n/catalog'
import { messages, type Lang } from '../i18n/messages'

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

export function getMobilePageTitle(pathname: string, lang: Lang = 'en'): string | null {
  const m = messages[lang]
  if (pathname === '/') return null // renders BUNON Wordmark
  if (pathname === '/shop') return m.bottomNav.shop
  if (pathname.startsWith('/shop/')) {
    const cat = pathname.slice('/shop/'.length)
    if (!cat) return m.bottomNav.shop
    if (cat.toLowerCase() === 'panjabi') return localizeCategory('Panjabi', lang)
    return cat.charAt(0).toUpperCase() + cat.slice(1)
  }
  if (pathname === '/collections') return lang === 'bn' ? 'সংগ্রহসমূহ' : 'Collections'
  if (pathname.startsWith('/collections/')) {
    const slug = pathname.slice('/collections/'.length)
    if (slug === 'new-arrivals') return m.search.newArrivals
    const c = getCollection(slug)
    return c ? localizeCollection(c, lang).name : lang === 'bn' ? 'সংগ্রহ' : 'Collection'
  }
  if (pathname.startsWith('/product/')) {
    const slug = pathname.slice('/product/'.length)
    const p = getProductBySlug(slug)
    return p ? localizeProduct(p, lang).name : lang === 'bn' ? 'পণ্য' : 'Product'
  }
  if (pathname === '/search') return m.bottomNav.search
  if (pathname === '/wishlist') return m.bottomNav.wishlist
  if (pathname === '/cart') return lang === 'bn' ? 'আপনার ব্যাগ' : 'Your Bag'
  if (pathname === '/checkout') return m.checkout.pageTitle
  if (pathname === '/account') return m.bottomNav.account
  if (pathname === '/our-story') return m.ourStory.pageTitle
  if (pathname === '/contact') return m.contact.crumb
  if (pathname === '/faq') return m.faq.crumb
  if (pathname === '/shipping') return lang === 'bn' ? 'ডেলিভারি' : 'Shipping'
  if (pathname === '/returns') return lang === 'bn' ? 'রিটার্ন ও পরিবর্তন' : 'Returns & Exchange'
  if (pathname === '/privacy') return lang === 'bn' ? 'গোপনীয়তা নীতি' : 'Privacy Policy'
  if (pathname === '/terms') return lang === 'bn' ? 'শর্তাবলী' : 'Terms & Conditions'
  if (pathname === '/design-system') return 'Design System'
  return lang === 'bn' ? 'বুনন' : 'BUNON'
}

export function getBackFallbackRoute(pathname: string): string {
  if (pathname.startsWith('/product/')) return '/shop'
  if (pathname.startsWith('/collections/')) return '/collections'
  if (pathname.startsWith('/shop/')) return '/shop'
  if (pathname === '/checkout') return '/cart'
  if (pathname === '/cart') return '/shop'
  return '/'
}
