import { messages } from '../i18n/messages'

/**
 * Structures that only exist once the site is driven by the admin dashboard.
 * Defaults mirror the original static storefront; src/lib/liveContent.ts overwrites them
 * in place with what is stored in Supabase (so components keep simple synchronous imports).
 */
export type Localized<T> = { en: T; bn: T }

export type HeroSlide = {
  id: string
  type: 'video' | 'image'
  src: string
  poster?: string
  kicker: Localized<string>
  lines: Localized<string[]>
  body: Localized<string>
  cta1: Localized<string>
  cta1Href: string
  cta2: Localized<string>
  cta2Href: string
}

const en = messages.en.hero
const bn = messages.bn.hero

export const hero: { interval: number; overlay: number; slides: HeroSlide[] } = {
  interval: 6,
  overlay: 45,
  slides: [
    {
      id: 'default',
      type: 'video',
      src: '/media/hero-bunon.mp4',
      poster: '/media/hero-poster.jpg',
      kicker: { en: en.kicker, bn: bn.kicker },
      lines: { en: [...en.titleLines], bn: [...bn.titleLines] },
      body: { en: en.body, bn: bn.body },
      cta1: { en: en.primaryCta, bn: bn.primaryCta },
      cta1Href: '/shop',
      cta2: { en: en.secondaryCta, bn: bn.secondaryCta },
      cta2Href: '/our-story',
    },
  ],
}

/** Home page sections in display order (the newsletter is static and always last). */
export const homeSections: Array<{ key: string; on: boolean }> = [
  'hero', 'festiveBanner', 'featured', 'newArrivals', 'signature', 'story', 'campaign', 'discovery', 'offers', 'craft',
].map((key) => ({ key, on: true }))

export const campaign = { on: true, side: 'right' as 'left' | 'right' }
export const bundle = { on: true }

export const filterGroups = { fabric: true, size: true, color: true, price: true, inStock: true, onOffer: true }

export type PopupItem = {
  id: string
  image?: { src: string; alt: string }
  kicker: Localized<string>
  title: Localized<string>
  body: Localized<string>
  cta: Localized<string>
  code: string
  href: string
  startsAt?: string
  endsAt?: string
}

/** Website popup controlled from Dashboard → Offers → Popup. `items` empty = use the static welcome offer. */
export const popup: {
  on: boolean
  delay: number
  freq: 'interval' | 'session' | 'day' | 'first'
  interval: number
  pages: 'all' | 'home' | 'shop'
  rotate: boolean
  mobile: boolean
  items: PopupItem[]
  live: boolean
} = { on: true, delay: 10, freq: 'interval', interval: 60 * 24 * 3, pages: 'all', rotate: false, mobile: true, items: [], live: false }

/** Product page "Delivery / COD / Exchange" notes, rebuilt from store settings. */
export const productNotes: Localized<Array<{ title: string; body: string }>> = { en: [], bn: [] }

/** Our Story page hero image + per-chapter images uploaded in the dashboard. */
export const story: { heroImage?: string; homeImage?: string; chapterImages: string[] } = { chapterImages: [] }

/** Categories from the dashboard: live ones get links, "soon" ones show as coming soon. */
export const categories: {
  live: Array<{ id: string; en: string; bn: string }>
  soon: Array<{ id: string; en: string; bn: string }>
  navBn: Array<{ label: string; href: string }> | null
  dynamic: boolean
} = { live: [], soon: [], navBn: null, dynamic: false }

export const campaignHref = { value: '/collections/festive' }

export const footerExtra: { hours: Localized<string>; map: string; phone2: string } = { hours: { en: '', bn: '' }, map: '', phone2: '' }
