/**
 * Live content layer: pulls everything the admin dashboard manages from Supabase and
 * writes it INTO the existing data modules (products, collections, messages, settings…).
 *
 *  - First visit: waits up to ~2.5 s for Supabase, then renders (falls back to bundled data).
 *  - Later visits: renders instantly from the last saved copy, refreshes in the background.
 *
 * Mapping notes (dashboard → storefront) live next to each block below.
 */
import { supabase, hasBackend } from './supabase'
import { messages } from '../i18n/messages'
import { registerBnProduct, registerBnCollection, registerCategory, bnFaqs, bnPolicies, bnDeliveryInfo } from '../i18n/catalog'
import { products, colors as staticColors, careFor } from '../data/products'
import { collections } from '../data/collections'
import { promotions, storeSettings, withDerivedDiscount } from '../data/promotions'
import { site } from '../data/site'
import { faqs, policies } from '../data/content'
import { images } from '../data/images'
import { deliveryInfo } from '../data/sizeGuide'
import { allFabrics, allSizes, priceRanges, sortOptions } from '../utils/filters'
import { primaryNav } from '../data/navigation'
import { DELIVERY } from '../context/StoreContext'
import * as live from '../data/live'
import type { Collection, ColorOption, ImageAsset, Product, Promotion, Size } from '../types'

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>
export type ContentBundle = {
  products: Row[]
  categories: Row[]
  collections: Row[]
  promos: Row[]
  popup: Row[]
  content: Record<string, any>
  at: number
}

const CACHE_KEY = 'bunon.live.v1'
const SIZE_ORDER = ['S', 'M', 'L', 'XL', 'XXL', 'XXXL']

/* ------------------------------------------------------------------ fetch */

export async function fetchBundle(): Promise<ContentBundle | null> {
  if (!supabase) return null
  const q = (t: string) => supabase!.select<Row>(t, 'position')
  const [p, c, col, pr, pop, sc] = await Promise.all([
    q('products'), q('categories'), q('collections'), q('promos'), q('popup_items'),
    supabase.select<Row>('site_content'),
  ])
  const err = p.error || c.error || col.error || pr.error || pop.error || sc.error
  if (err) throw err
  const content: Record<string, any> = {}
  for (const r of sc.data ?? []) content[r.key] = r.data
  return { products: p.data ?? [], categories: c.data ?? [], collections: col.data ?? [], promos: pr.data ?? [], popup: pop.data ?? [], content, at: Date.now() }
}

export function readCache(): ContentBundle | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    return raw ? (JSON.parse(raw) as ContentBundle) : null
  } catch {
    return null
  }
}

export function writeCache(b: ContentBundle) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(b)) } catch { /* storage full — ignore */ }
}

/** Compare two bundles while ignoring the fetch timestamp. */
export const sameBundle = (a: ContentBundle | null, b: ContentBundle | null) =>
  !!a && !!b && JSON.stringify({ ...a, at: 0 }) === JSON.stringify({ ...b, at: 0 })

/* ------------------------------------------------------------------ helpers */

const isEmpty = (b: ContentBundle) => !b.products.length && !Object.keys(b.content).length
const L = (o: Row | undefined, k: string, lang: 'en' | 'bn', fb = '') => (o?.[`${k}_${lang}`] ?? o?.[`${k}_en`] ?? fb) as string
const splitLines = (s: string) => String(s || '').split('\n').map((x) => x.trim()).filter(Boolean)
const setArr = <T,>(target: T[], next: T[]) => { target.splice(0, target.length, ...next) }
const mut = (o: unknown) => o as Row

/** Dashboard image objects are { src?, tone, label, video? } — only real uploads have `src`. */
const imgOf = (o: Row | undefined | null, alt: string, fallback?: ImageAsset): ImageAsset | undefined =>
  o?.src ? { src: o.src, alt: o.alt || alt, position: o.position || 'center' } : fallback

function iso(v: unknown, fb: string) {
  if (!v) return fb
  const d = new Date(String(v))
  return Number.isFinite(d.getTime()) ? d.toISOString() : fb
}

/* ------------------------------------------------------------------ apply */

const original = new Map<string, Product>()

export function applyBundle(b: ContentBundle | null) {
  if (!b || isEmpty(b)) return false
  const C = b.content
  if (!original.size) for (const p of products) original.set(p.id, p)

  /* settings → delivery fees, free-delivery threshold, low-stock level, services */
  const st = C.settings ?? {}
  const bd = C.priv?.bundle ?? {}
  Object.assign(storeSettings, {
    deliveryInsideDhaka: num(st.inside, storeSettings.deliveryInsideDhaka),
    deliveryOutsideDhaka: num(st.outside, storeSettings.deliveryOutsideDhaka),
    deliveryExpress: num(st.express, storeSettings.deliveryExpress),
    freeDeliveryThreshold: st.freeOn === false ? Number.MAX_SAFE_INTEGER : num(st.free, storeSettings.freeDeliveryThreshold),
    bundleMinQty: num(bd.minQty, storeSettings.bundleMinQty),
    bundleDiscountPercent: bd.on === false ? 0 : num(bd.pct, storeSettings.bundleDiscountPercent),
  })
  live.bundle.on = bd.on !== false
  Object.assign(DELIVERY, {
    insideDhaka: storeSettings.deliveryInsideDhaka,
    outsideDhaka: storeSettings.deliveryOutsideDhaka,
    express: storeSettings.deliveryExpress,
    freeThreshold: storeSettings.freeDeliveryThreshold,
    expressOn: st.expressOn !== false,
  })
  if (Array.isArray(st.services) && st.services.length) {
    for (const lang of ['en', 'bn'] as const) {
      mut(messages[lang].home).services = st.services.map((s: Row) => ({ title: L(s, 't', lang), body: L(s, 'b', lang) }))
    }
  }
  applyDeliveryCopy(st)

  /* palette → colour swatches */
  const palette: Record<string, ColorOption> = { ...staticColors }
  for (const [id, v] of Object.entries(C.palette ?? {})) {
    if (Array.isArray(v)) palette[id] = { id, name: String(v[0]), hex: String(v[1]) }
  }

  /* categories */
  const cats = b.categories
  for (const c of cats) registerCategory(c.id, c.name_en, c.name_bn)
  const catName = (id: string) => cats.find((c) => c.id === id)?.name_en ?? (id ? id[0].toUpperCase() + id.slice(1) : 'Panjabi')
  const live1 = cats.filter((c) => c.status === 'live')
  const soon = cats.filter((c) => c.status === 'soon')
  live.categories.dynamic = cats.length > 0
  live.categories.live = live1.map((c) => ({ id: c.id, en: c.name_en, bn: c.name_bn }))
  live.categories.soon = soon.map((c) => ({ id: c.id, en: c.name_en, bn: c.name_bn }))
  mut(messages.en.shop).upcomingCategories = soon.map((c) => c.name_en)
  mut(messages.bn.shop).upcomingCategories = soon.map((c) => c.name_bn || c.name_en)
  applyNav(live1, soon)

  /* products */
  const lowAt = num(st.lowStock, 3)
  const next: Product[] = b.products.filter((r) => r.published !== false).map((r) => {
    const o = original.get(r.id)
    const stock: Record<string, any> = r.stock ?? {}
    let sizes = SIZE_ORDER.filter((z) => stock[z] !== undefined && stock[z] !== '' && stock[z] !== null) as Size[]
    if (!sizes.length) sizes = (o?.sizes ?? ['S', 'M', 'L', 'XL', 'XXL']) as Size[]
    const qty = (z: string) => Number(stock[z] ?? 0) || 0
    const hasStockData = Object.keys(stock).length > 0
    const unavailable = hasStockData ? sizes.filter((z) => qty(z) <= 0) : (o?.unavailableSizes ?? [])
    const low = hasStockData ? sizes.find((z) => qty(z) > 0 && qty(z) <= lowAt) : undefined
    const imgs = (Array.isArray(r.images) ? r.images : []).filter((i: Row) => i?.src).map((i: Row) => ({ src: i.src, alt: r.name_en, position: i.position || 'center' }))
    const name = r.name_en || o?.name || 'BUNON'
    const p: Product = {
      id: r.id,
      slug: r.slug || o?.slug || slugify(name) || r.id,
      sku: r.sku || o?.sku || r.id,
      name,
      category: catName(r.category_id),
      categorySlug: r.category_id || 'panjabi',
      collectionSlugs: Array.isArray(r.collections) ? r.collections : [],
      price: Number(r.price) || 0,
      compareAtPrice: Number(r.compare_at) > Number(r.price) ? Number(r.compare_at) : undefined,
      colors: (r.colors ?? []).map((id: string) => palette[id]).filter(Boolean),
      sizes,
      unavailableSizes: unavailable,
      lowStockNote: low ? { size: low, left: qty(low) } : undefined,
      fabric: (r.fabric || o?.fabric || 'Cotton') as Product['fabric'],
      fit: r.fit || o?.fit || 'Regular fit',
      badge: (r.badge || undefined) as Product['badge'],
      isNew: (r.collections ?? []).includes('new-arrivals') || r.badge === 'New Arrival',
      inStock: hasStockData ? sizes.some((z) => qty(z) > 0) : (o?.inStock ?? true),
      images: imgs.length ? imgs : (o?.images ?? [images.featured]),
      shortDescription: r.short_en || o?.shortDescription || '',
      description: r.desc_en || r.short_en || o?.description || '',
      care: careFor(r.fabric || o?.fabric || 'Cotton'),
      addedAt: String(r.added || r.created_at || o?.addedAt || '2026-01-01').slice(0, 10),
      offerEndsAt: o?.offerEndsAt,
      faq: Array.isArray(r.faq) ? r.faq.filter((f: Row) => f.q_en || f.q_bn) : [],
    }
    registerBnProduct(p.id, {
      name: r.name_bn || name,
      shortDescription: r.short_bn || p.shortDescription,
      description: r.desc_bn || r.short_bn || p.description,
    })
    return withDerivedDiscount(p)
  })
  if (next.length) setArr(products, next)

  /* collections (auto ones like new-arrivals keep their special page) */
  const cols: Collection[] = b.collections.filter((c) => !c.auto).map((c) => {
    const old = collections.find((x) => x.slug === c.slug)
    registerBnCollection(c.slug, { name: c.name_bn || c.name_en, kicker: c.kicker_bn || c.kicker_en || '', description: c.desc_bn || c.desc_en || '' })
    return {
      slug: c.slug,
      name: c.name_en,
      kicker: c.kicker_en || '',
      description: c.desc_en || '',
      image: imgOf(c.image, c.name_en, old?.image ?? images.featured)!,
      showHome: c.show_home !== false,
    }
  })
  if (cols.length) setArr(collections, cols)
  for (const c of b.collections.filter((x) => x.auto)) {
    registerBnCollection(c.slug, { name: c.name_bn || c.name_en, kicker: c.kicker_bn || '', description: c.desc_bn || '' })
  }

  /* promotions: announcements stay static (top bar), everything else comes from the dashboard */
  const keep = promotions.filter((p) => p.type === 'announcement')
  const now = new Date().toISOString()
  const mapped: Promotion[] = []
  b.promos.forEach((r, i) => {
    const base: Promotion = {
      id: String(r.id),
      type: r.type === 'banner' ? 'banner' : r.type === 'flash' ? 'flashSale' : 'coupon',
      title_en: r.title_en || '', title_bn: r.title_bn || r.title_en || '',
      subtitle_en: r.sub_en || '', subtitle_bn: r.sub_bn || r.sub_en || '',
      code: r.code || undefined,
      discountType: r.dtype === 'flat' ? 'flat' : 'percent',
      value: Number(r.value) || 0,
      minOrder: Number(r.min_order) || undefined,
      startsAt: iso(r.starts_at, now),
      endsAt: iso(r.ends_at, '2099-12-31T23:59:59Z'),
      image: imgOf(r.image, r.title_en || 'BUNON', r.type === 'banner' ? images.featured : undefined),
      ctaLabel_en: r.cta_en || (r.code ? 'Shop now' : 'View offers'),
      ctaLabel_bn: r.cta_bn || (r.code ? 'এখনই কিনুন' : 'অফার দেখুন'),
      ctaLink: r.href || (r.scope === 'collection' && r.scope_collections?.[0] ? `/collections/${r.scope_collections[0]}` : '/shop'),
      active: !!r.active,
      priority: 100 - i,
      scope: r.scope || 'all',
      scopeCategories: r.scope_categories ?? [],
      scopeCollections: r.scope_collections ?? [],
      scopeProducts: r.scope_products ?? [],
      showOnOffers: r.show_on_offers !== false,
    }
    mapped.push(base)
    // A coupon limited to one collection also powers that collection's offer card (e.g. Signature).
    if (base.type === 'coupon' && base.scope === 'collection' && base.scopeCollections?.length && base.showOnOffers) {
      mapped.push({ ...base, id: base.id + '-col', type: 'collectionOffer', targetCollection: base.scopeCollections[0] })
    }
  })
  setArr(promotions, [...keep, ...mapped])

  /* hero slider */
  const H = C.hero
  if (H?.slides?.length) {
    const slides = H.slides.filter((s: Row) => s.on !== false).map((s: Row, i: number): live.HeroSlide => {
      const isVideo = s.type === 'video' || !!s.media?.video
      const src = s.media?.src || (i === 0 && isVideo ? '/media/hero-bunon.mp4' : '') || (isVideo ? '/media/hero-bunon.mp4' : images.heroMain.src)
      return {
        id: String(s.id ?? i), type: isVideo ? 'video' : 'image', src,
        poster: isVideo ? (s.poster?.src || '/media/hero-poster.jpg') : undefined,
        kicker: { en: L(s, 'kicker', 'en'), bn: L(s, 'kicker', 'bn') },
        lines: { en: splitLines(L(s, 'lines', 'en')), bn: splitLines(L(s, 'lines', 'bn')) },
        body: { en: L(s, 'body', 'en'), bn: L(s, 'body', 'bn') },
        cta1: { en: L(s, 'cta1', 'en'), bn: L(s, 'cta1', 'bn') }, cta1Href: s.cta1_href || '/shop',
        cta2: { en: L(s, 'cta2', 'en'), bn: L(s, 'cta2', 'bn') }, cta2Href: s.cta2_href || '',
      }
    })
    if (slides.length) setArr(live.hero.slides, slides)
    live.hero.interval = Math.max(3, num(H.interval, 6))
    live.hero.overlay = num(H.overlay, 45)
  }

  /* home sections: order + on/off */
  if (Array.isArray(C.sections) && C.sections.length) setArr(live.homeSections, C.sections.map((s: Row) => ({ key: s.key, on: s.on !== false })))

  /* campaign */
  const cp = C.campaign
  if (cp) {
    live.campaign.on = cp.on !== false
    live.campaign.side = cp.side === 'left' ? 'left' : 'right'
    for (const lang of ['en', 'bn'] as const) {
      Object.assign(messages[lang].home, {
        campaignKicker: L(cp, 'kicker', lang), campaignTitle: L(cp, 'title', lang),
        campaignBody: L(cp, 'body', lang), campaignCta: L(cp, 'cta', lang),
      })
    }
    live.campaignHref.value = cp.href || '/collections/festive'
    const im = imgOf(cp.image, 'BUNON campaign')
    if (im) mut(images).campaign = im
  }

  /* curated privileges + bundle copy */
  const pv = C.priv
  if (pv) {
    for (const lang of ['en', 'bn'] as const) {
      const o = mut(messages[lang].offers)
      if (Array.isArray(pv.cards) && pv.cards.length) {
        o.curatedTiles = pv.cards.map((c: Row) => ({ kicker: L(c, 'kicker', lang), title: L(c, 'title', lang), desc: L(c, 'desc', lang), cta: L(c, 'cta', lang), href: c.href || '/offers' }))
      }
      if (pv.kicker_en) o.curatedKicker = L(pv, 'kicker', lang)
      const t = L(pv, 'title', lang)
      if (t) { const w = t.split(' '); o.curatedTitleEm = w.pop() ?? ''; o.curatedTitlePrefix = w.length ? w.join(' ') + ' ' : '' }
      const b2 = pv.bundle ?? {}
      const pct = num(b2.pct, 10), min = num(b2.minQty, 2)
      if (b2.kicker_en) o.bundleKicker = L(b2, 'kicker', lang)
      if (b2.body_en) o.bundleBody = L(b2, 'body', lang)
      if (b2.cta_en) o.bundleCta = L(b2, 'cta', lang)
      o.bundleTitlePrefix = lang === 'bn' ? `যেকোনো ${bnNum(min)}টি নিন, পান ` : `Buy ${min}, get `
      o.bundleTitleEm = lang === 'bn' ? `${bnNum(pct)}% ছাড়` : `${pct}% off`
      o.pdpBundleRule = lang === 'bn' ? `যেকোনো ${bnNum(min)}+ পোশাকে ব্যাগে স্বয়ংক্রিয় ${bnNum(pct)}% ছাড়` : `Buy any ${min}+ pieces for ${pct}% off automatically in bag`
    }
  }

  /* editorial story block on the home page + Our Story page */
  const sy = C.story
  if (sy) {
    for (const lang of ['en', 'bn'] as const) {
      const h = mut(messages[lang].home)
      if (sy.home_kicker_en) h.storyKicker = L(sy, 'home_kicker', lang)
      if (sy.home_statement_en) h.storyStatement = L(sy, 'home_statement', lang)
      if (sy.home_body_en) h.storyBody = L(sy, 'home_body', lang)
      const os = mut(messages[lang].ourStory)
      if (sy.kicker_en) os.heroKicker = L(sy, 'kicker', lang)
      if (sy.titleA_en || sy.titleB_en) { os.heroTitlePrefix = L(sy, 'titleA', lang); os.heroTitleEm = L(sy, 'titleB', lang) }
      if (Array.isArray(sy.chapters) && sy.chapters.length) {
        os.chapters = sy.chapters.map((c: Row) => ({ kicker: L(c, 'kicker', lang), title: L(c, 'title', lang), body: L(c, 'body', lang) }))
      }
    }
    live.story.heroImage = sy.heroImage?.src
    live.story.homeImage = sy.home_image?.src
    live.story.chapterImages = (sy.chapters ?? []).map((c: Row) => c.image?.src || '')
    if (sy.home_image?.src) mut(images).storyA = { src: sy.home_image.src, alt: 'BUNON — the weave', position: 'center' }
  }

  /* footer: contact, social, chat, policy pages, FAQ */
  const F = C.footer
  if (F) {
    const contact = mut(site.contact)
    if (F.email) contact.email = F.email
    if (F.phone) contact.phone = F.phone
    contact.chat = {
      whatsappNumber: F.chat?.waOn === false ? '' : String(F.chat?.wa || '').replace(/\D/g, ''),
      whatsappPrefill: F.chat?.waMsg || site.contact.chat.whatsappPrefill,
      messengerUsername: F.chat?.msOn === false ? '' : String(F.chat?.ms || ''),
    }
    for (const lang of ['en', 'bn'] as const) {
      const s = mut(messages[lang].site)
      if (F.address_en) s.address = L(F, 'address', lang)
      if (Array.isArray(F.social)) s.social = F.social.filter((x: Row) => x.on !== false && x.url).map((x: Row) => ({ label: x.net, href: socialHref(x.net, x.url) }))
    }
    live.footerExtra.hours = { en: F.hours_en || '', bn: F.hours_bn || F.hours_en || '' }
    live.footerExtra.map = F.map || ''
    live.footerExtra.phone2 = F.phone2 || ''
    if (F.pages) {
      for (const [k, pg] of Object.entries<Row>(F.pages)) {
        const sec = (lang: 'en' | 'bn') => (pg.sections ?? []).map((s: Row) => ({ heading: L(s, 'h', lang), body: splitLines(L(s, 'b', lang)) }))
        mut(policies)[k] = { title: pg.title_en, intro: pg.intro_en || '', sections: sec('en') }
        mut(bnPolicies)[k] = { title: pg.title_bn || pg.title_en, intro: pg.intro_bn || pg.intro_en || '', sections: sec('bn') }
      }
    }
    if (Array.isArray(F.faqs) && F.faqs.length) {
      const g = (lang: 'en' | 'bn') => F.faqs.map((x: Row) => ({ group: L(x, 'g', lang), items: (x.items ?? []).map((i: Row) => ({ q: L(i, 'q', lang), a: L(i, 'a', lang) })) }))
      setArr(faqs as any[], g('en'))
      setArr(bnFaqs as any[], g('bn'))
    }
  }

  /* shop filters */
  const fl = C.filters
  if (fl) {
    live.filterGroups.fabric = fl.fabric?.on !== false
    live.filterGroups.size = fl.size?.on !== false
    live.filterGroups.color = fl.color?.on !== false
    live.filterGroups.price = fl.price?.on !== false
    live.filterGroups.inStock = fl.extra?.inStock !== false
    live.filterGroups.onOffer = fl.extra?.onOffer !== false
    if (Array.isArray(fl.fabric?.items) && fl.fabric.items.length) setArr(allFabrics, fl.fabric.items)
    if (Array.isArray(fl.size?.items) && fl.size.items.length) setArr(allSizes, fl.size.items)
    if (Array.isArray(fl.price?.items)) {
      fl.price.items.forEach((it: Row, i: number) => {
        const r = mut(priceRanges)[i]
        if (r) Object.assign(r, { label: it.l || r.label, min: num(it.min, r.min), max: it.max === '' || it.max == null ? Infinity : num(it.max, r.max) })
      })
    }
    if (Array.isArray(fl.sort)) {
      const on = new Set(fl.sort.filter((s: Row) => s.on !== false).map((s: Row) => s.id))
      const kept = (sortOptions as readonly Row[]).filter((o) => on.has(o.id))
      if (kept.length) setArr(sortOptions as unknown as Row[], kept)
    }
  }

  /* website popup */
  const P = C.popup
  if (P) {
    Object.assign(live.popup, {
      on: P.on !== false, delay: num(P.delay, 6), freq: P.freq || 'interval', interval: Math.max(1, num(P.interval, 15)),
      pages: P.pages || 'all', rotate: P.rotate !== false, mobile: P.mobile !== false, live: true,
    })
    const nowMs = Date.now()
    live.popup.items = b.popup
      .filter((r) => r.active && (!r.starts_at || Date.parse(r.starts_at) <= nowMs) && (!r.ends_at || Date.parse(r.ends_at) >= nowMs))
      .map((r) => ({
        id: String(r.id),
        image: r.image?.src ? { src: r.image.src, alt: r.title_en || 'BUNON' } : undefined,
        kicker: { en: r.kicker_en || '', bn: r.kicker_bn || r.kicker_en || '' },
        title: { en: r.title_en || '', bn: r.title_bn || r.title_en || '' },
        body: { en: r.body_en || '', bn: r.body_bn || r.body_en || '' },
        cta: { en: r.cta_en || 'Shop now', bn: r.cta_bn || 'এখনই দেখুন' },
        code: r.code || '', href: r.href || '/shop', startsAt: r.starts_at || undefined, endsAt: r.ends_at || undefined,
      }))
  }

  return true
}

/* ------------------------------------------------------------------ copy that depends on settings */

function applyDeliveryCopy(st: Row) {
  const tk = (n: number, lang: 'en' | 'bn') => (lang === 'bn' ? '৳' + bnNum(n) : '৳' + n.toLocaleString('en-US'))
  const i = storeSettings.deliveryInsideDhaka, o = storeSettings.deliveryOutsideDhaka
  const free = st.freeOn === false ? 0 : storeSettings.freeDeliveryThreshold
  const days = num(st.exchangeDays, 7)
  for (const lang of ['en', 'bn'] as const) {
    const c = mut(messages[lang].checkout)
    c.standardBody = lang === 'bn'
      ? `ঢাকার ভেতরে ${tk(i, lang)} · ঢাকার বাইরে ${tk(o, lang)}${free ? ` · ${tk(free, lang)}+ অর্ডারে ফ্রি` : ''}`
      : `Inside Dhaka ${tk(i, lang)} · Outside Dhaka ${tk(o, lang)}${free ? ` · free over ${tk(free, lang)}` : ''}`
    c.expressBody = lang === 'bn' ? 'অগ্রাধিকার ভিত্তিতে দ্রুত ডেলিভারি' : 'Priority dispatch'
    const off = mut(messages[lang].offers)
    if (free) off.pdpFreeShipRule = lang === 'bn' ? `${tk(free, lang)}+ অর্ডারে ফ্রি স্ট্যান্ডার্ড ডেলিভারি` : `Complimentary standard delivery on orders over ${tk(free, lang)}`
  }
  const notes = {
    en: [
      { title: 'Delivery', body: `Inside Dhaka ${tk(i, 'en')} · Outside Dhaka ${tk(o, 'en')}${free ? ` · free over ${tk(free, 'en')}` : ''}.` },
      { title: 'Cash on Delivery', body: 'Pay in cash when your order arrives.' },
      { title: 'Exchange', body: `Size exchange within ${days} days on unworn pieces with tags — see our exchange policy.` },
    ],
    bn: [
      { title: 'ডেলিভারি', body: `ঢাকার ভেতরে ${tk(i, 'bn')} · ঢাকার বাইরে ${tk(o, 'bn')}${free ? ` · ${tk(free, 'bn')}+ অর্ডারে ফ্রি` : ''}।` },
      { title: 'ক্যাশ অন ডেলিভারি', body: 'পণ্য হাতে পেয়ে নগদে মূল্য পরিশোধ করুন।' },
      { title: 'সাইজ পরিবর্তন', body: `ট্যাগসহ অব্যবহৃত পোশাকে ${bnNum(days)} দিনের মধ্যে সাইজ পরিবর্তন — এক্সচেঞ্জ নীতিমালা দেখুন।` },
    ],
  }
  setArr(deliveryInfo, notes.en)
  setArr(bnDeliveryInfo, notes.bn)
}

/** Wording for a real (non-demo) shop, used whenever Supabase is connected. */
export function applyLiveCopy() {
  if (!hasBackend) return
  const en = messages.en, bn = messages.bn
  Object.assign(en.checkout, {
    intro: 'Cash on delivery — review your details and confirm. Our team will call to confirm before dispatch.',
    doneKicker: 'Order received',
    doneBodyBeforeRef: 'Your order has been received. Our team will call you shortly to confirm it. Your order number is',
    confirmDemoOrder: 'Confirm order',
    demoConfirmNote: 'You pay in cash when the order arrives.',
    errOnlinePay: 'Online payment is coming soon — please choose Cash on Delivery.',
  })
  Object.assign(bn.checkout, {
    intro: 'ক্যাশ অন ডেলিভারি — তথ্য দেখে অর্ডার নিশ্চিত করুন। পাঠানোর আগে আমাদের টিম ফোনে নিশ্চিত করবে।',
    doneKicker: 'অর্ডার গ্রহণ করা হয়েছে',
    doneBodyBeforeRef: 'আপনার অর্ডারটি আমরা পেয়েছি। শীঘ্রই আমাদের টিম ফোনে নিশ্চিত করবে। আপনার অর্ডার নম্বর',
    confirmDemoOrder: 'অর্ডার নিশ্চিত করুন',
    demoConfirmNote: 'পণ্য হাতে পেয়ে নগদে মূল্য পরিশোধ করবেন।',
    errOnlinePay: 'অনলাইন পেমেন্ট শীঘ্রই আসছে — অনুগ্রহ করে ক্যাশ অন ডেলিভারি বেছে নিন।',
  })
  Object.assign(en.cart, {
    freeDeliveryPageRemain: (amt: string) => `Add ${amt} more for complimentary standard delivery.`,
    freeDeliveryQualified: 'You qualify for complimentary delivery.',
    freeDeliveryPageQualified: 'Your order qualifies for complimentary standard delivery.',
    demoRuleSr: '',
    demoSummaryNote: 'Cash on delivery — pay when your order arrives.',
  })
  Object.assign(bn.cart, {
    freeDeliveryPageRemain: (amt: string) => `ফ্রি স্ট্যান্ডার্ড ডেলিভারির জন্য আরও ${amt} যোগ করুন।`,
    freeDeliveryQualified: 'আপনার অর্ডারটি ফ্রি ডেলিভারির জন্য যোগ্য।',
    freeDeliveryPageQualified: 'আপনার অর্ডারটি ফ্রি স্ট্যান্ডার্ড ডেলিভারির জন্য যোগ্য।',
    demoRuleSr: '',
    demoSummaryNote: 'ক্যাশ অন ডেলিভারি — পণ্য হাতে পেয়ে মূল্য পরিশোধ।',
  })
  mut(en.footer).copyright = (y: number) => `© ${y} BUNON (বুনন). All rights reserved.`
  mut(bn.footer).copyright = (y: number) => `© ${String(y).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)])} BUNON (বুনন)। সর্বস্বত্ব সংরক্ষিত।`
  mut(en.policies).draftNotice = ''
  mut(bn.policies).draftNotice = ''
}

/* ------------------------------------------------------------------ small utils */

function num(v: unknown, fb: number) {
  const n = Number(v)
  return v === '' || v == null || !Number.isFinite(n) ? fb : n
}
function bnNum(n: number) {
  return new Intl.NumberFormat('bn-BD', { maximumFractionDigits: 0 }).format(n)
}
export function slugify(s: string) {
  return String(s).toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-')
}

/** Social entries from the dashboard: numbers become wa.me / viber / tel links. */
export function socialHref(net: string, v: string) {
  const val = String(v || '').trim()
  const digits = val.replace(/\D/g, '')
  if (net === 'WhatsApp') return /^https?:/.test(val) ? val : `https://wa.me/${digits}`
  if (net === 'Viber') return `viber://chat?number=%2B${digits}`
  if (net === 'Phone') return `tel:+${digits}`
  if (net === 'Email') return `mailto:${val}`
  return /^https?:\/\//.test(val) ? val : `https://${val}`
}

/** Header menus: "Men" mega-menu category links follow the dashboard categories. */
function applyNav(liveCats: Row[], soon: Row[]) {
  const men = primaryNav.find((n) => n.href === '/shop')
  const group = men?.mega?.groups[0]
  if (!group) return
  group.links = [
    ...liveCats.map((c) => ({ label: c.name_en, href: `/shop/${c.id}` })),
    ...soon.slice(0, 3).map((c) => ({ label: `${c.name_en} — coming soon`, href: '/shop' })),
    { label: 'View all', href: '/shop' },
  ]
  live.categories.navBn = [
    ...liveCats.map((c) => ({ label: c.name_bn || c.name_en, href: `/shop/${c.id}` })),
    ...soon.slice(0, 3).map((c) => ({ label: `${c.name_bn || c.name_en} — শীঘ্রই আসছে`, href: '/shop' })),
    { label: 'সব দেখুন', href: '/shop' },
  ]
}
