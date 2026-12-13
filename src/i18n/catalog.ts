import type { Collection, Fabric, NavGroup, NavItem, Product } from '../types'
import type { ContentSection } from '../data/content'
import type { Lang } from './messages'
import { categories as liveCategories } from '../data/live'

const bnFabrics: Record<Fabric, string> = {
  Cotton: 'সুতি',
  'Linen Blend': 'লিনেন ব্লেন্ড',
  Khadi: 'খাদি',
  Jacquard: 'জ্যাকার্ড',
  'Silk Blend': 'সিল্ক ব্লেন্ড',
}

const bnColors: Record<string, string> = {
  ivory: 'আইভরি',
  white: 'সাদা',
  sand: 'বালু রং',
  stone: 'স্টোন গ্রে',
  forest: 'ফরেস্ট সবুজ',
  olive: 'জলপাই',
  charcoal: 'চারকোল',
  ink: 'কালো (ইঙ্ক)',
  midnight: 'মিডনাইট নীল',
  brass: 'অ্যান্টিক ব্রাস',
  maroon: 'মেরুন',
  mustard: 'সরিষা রং',
  pearl: 'মুক্তা সাদা',
  saffron: 'স্যাফরন',
  mist: 'হালকা নীল',
}

const bnFits: Record<string, string> = {
  'Regular fit': 'রেগুলার ফিট',
  'Tailored fit': 'টেইলার্ড ফিট',
  'Relaxed fit': 'রিল্যাক্সড ফিট',
  'Slim fit': 'স্লিম ফিট',
}

const bnBadges: Record<string, string> = {
  'Festive Edit': 'উৎসব সংস্করণ',
  Signature: 'সিগনেচার',
  'New Arrival': 'নতুন আগমন',
}

const bnCareMap: Record<string, string[]> = {
  Cotton: ['হালকা মেশিন ওয়াশ, ঠান্ডা পানিতে', 'গাঢ় রঙের কাপড় আলাদা ধুয়ে নিন', 'ছায়ায় শুকান', 'উল্টো পাশে হালকা ইস্ত্রি করুন'],
  'Linen Blend': ['হাতে ধোয়া বা ঠান্ডা পানিতে মৃদু ওয়াশ', 'কাপড় মুচড়িয়ে চিপবেন না', 'ছায়ায় সমানভাবে শুকান', 'হালকা ভেজা অবস্থায় ইস্ত্রি করুন'],
  'Silk Blend': ['ড্রাই ক্লিন করার পরামর্শ দেওয়া হয়', 'প্যাডেড হ্যাঙ্গারে সংরক্ষণ করুন', 'সতেজ রাখতে স্টিম ব্যবহার করুন', 'পারফিউম বা সুগন্ধি সরাসরি লাগাবেন না'],
  Jacquard: ['ড্রাই ক্লিন করার পরামর্শ দেওয়া হয়', 'উল্টো পাশে কম তাপে ইস্ত্রি করুন', 'শ্বাসযোগ্য কভারে ভাঁজ করে রাখুন'],
  Khadi: ['হালকা মেশিন ওয়াশ, ঠান্ডা পানিতে', 'গাঢ় রঙের কাপড় আলাদা ধুয়ে নিন', 'ছায়ায় শুকান', 'উল্টো পাশে হালকা ইস্ত্রি করুন'],
}

const bnProducts: Record<string, { name: string; shortDescription: string; description: string }> = {
  p01: {
    name: 'আইভরি জ্যাকার্ড পাঞ্জাবি',
    shortDescription: 'মৃদু দ্যুতিময় টোনাল জ্যাকার্ড বুনন ও পরিচ্ছন্ন ব্যান্ড কলার।',
    description: 'হালকা আলো-ছায়ায় ঝলমলে টোনাল জ্যাকার্ডে তৈরি এই পাঞ্জাবিতে রয়েছে মার্জিত ব্যান্ড কলার এবং হিডেন প্ল্যাকেট। সন্ধ্যার আড্ডা ও উৎসবের সকাল — দুই সময়ের জন্যই মানানসই।',
  },
  p02: {
    name: 'মেরুন সিল্ক-ব্লেন্ড পাঞ্জাবি',
    shortDescription: 'সূক্ষ্ম সূচিকর্ম ও মসৃণ ফলসহ গভীর মেরুন সিল্ক ব্লেন্ড।',
    description: 'প্ল্যাকেটে সূক্ষ্ম এমব্রয়ডারি ও গভীর মেরুন রঙের সিল্ক ব্লেন্ডে তৈরি। পরিমিত টেইলার্ড বডি, সাইড স্লিট ও সমরঙা বোতাম এতে এনেছে আধুনিক আভিজাত্য।',
  },
  p03: {
    name: 'স্যান্ড লিনেন-ব্লেন্ড পাঞ্জাবি',
    shortDescription: 'উষ্ণ বালু রঙে বাতাস চলাচলযোগ্য লিনেন ব্লেন্ড ও রিল্যাক্সড কাট।',
    description: 'প্রাকৃতিক টেক্সচারসমৃদ্ধ আরামদায়ক লিনেন ব্লেন্ড। নিত্যদিনের স্বাচ্ছন্দ্যময় পরিধানের জন্য রিল্যাক্সড বডি ও পরিমিত দৈর্ঘ্যে তৈরি।',
  },
  p04: {
    name: 'চারকোল কটন পাঞ্জাবি',
    shortDescription: 'গভীর চারকোল রঙে নির্ভরযোগ্য ও আরামদায়ক সুতি পাঞ্জাবি।',
    description: 'কোমল ও মধ্যম ওজনের খাঁটি সুতি কাপড়ে চারকোল রঙের পরিমিত নকশা। প্যান্ট কিংবা পায়জামা — দুয়ের সাথেই মানানসই প্রতিদিনের পরিধানের পাঞ্জাবি।',
  },
  p05: {
    name: 'অফ-হোয়াইট খাদি পাঞ্জাবি',
    shortDescription: 'আসল তাঁতের অনুভূতিসমৃদ্ধ টেক্সচার্ড খাদি পাঞ্জাবি।',
    description: 'প্রাকৃতিক বুননের টেক্সচার্ড খাদি যা প্রতিটি পোশাকে আনে নিজস্ব স্বকীয়তা। ঢিলেঢালা, বাতাস চলাচলযোগ্য এবং সহজে মানিয়ে যাওয়ার মতো।',
  },
  p06: {
    name: 'মাস্টার্ড টেক্সচার্ড পাঞ্জাবি',
    shortDescription: 'উষ্ণ সরিষা রঙে ডবি-টেক্সচার্ড সুতি পাঞ্জাবি।',
    description: 'উষ্ণ সরিষা রঙের সুতি কাপড়ে সূক্ষ্ম ডবি টেক্সচার গভীরতা যোগ করেছে। সরু ব্যান্ড কলার ও সমরঙা সেলাইয়ে পরিচ্ছন্ন রূপ।',
  },
  p07: {
    name: 'মিডনাইট জ্যাকার্ড পাঞ্জাবি',
    shortDescription: 'সন্ধ্যার আয়োজনের জন্য গভীর মিডনাইট জ্যাকার্ড।',
    description: 'গভীর মিডনাইট নীলে জ্যামিতিক মোটিফে বোনা। সন্ধ্যার অনুষ্ঠানে তীক্ষ্ণ ও মার্জিত লুকের জন্য টেইলার্ড কাটে তৈরি।',
  },
  p08: {
    name: 'পার্ল লিনেন-ব্লেন্ড পাঞ্জাবি',
    shortDescription: 'উষ্ণ দিনের জন্য সতেজ মুক্তা-সাদা লিনেন ব্লেন্ড।',
    description: 'মৃদু মুক্তা-সাদা রঙের আরামদায়ক লিনেন ব্লেন্ড। দুপুরের রোদে হালকা, আবার বিশেষ দাওয়াতেও সমান পরিপাটি।',
  },
  p09: {
    name: 'ক্লাসিক হোয়াইট কটন পাঞ্জাবি',
    shortDescription: 'চিরায়ত সাদা সুতি পাঞ্জাবি, পরিশীলিত কাটে।',
    description: 'পরিচ্ছন্ন সাদা রঙের মিহি সুতি — প্রতিটি ওয়ার্ডরোবের অপরিহার্য অংশ। মাপমতো দৈর্ঘ্য ও নিখুঁত কলার এটিকে সব সময়ের জন্য মানানসই করে তুলেছে।',
  },
  p10: {
    name: 'স্যাফরন এমব্রয়ডার্ড পাঞ্জাবি',
    shortDescription: 'টোনাল সূচিকর্মসমৃদ্ধ উষ্ণ স্যাফরন সিল্ক ব্লেন্ড।',
    description: 'শান্ত উৎসবের আবহ এনে দেওয়া উষ্ণ স্যাফরন রঙের সিল্ক ব্লেন্ড ও সূক্ষ্ম এমব্রয়ডারি। টেইলার্ড ফিট ও পরিপাটি কলারের সমন্বয়।',
  },
  p11: {
    name: 'ইঙ্ক ব্ল্যাক পাঞ্জাবি',
    shortDescription: 'আধুনিক ও স্লিম কাটে গভীর কালো সুতি পাঞ্জাবি।',
    description: 'সমকালীন কাটে তৈরি গভীর কালো রঙের সুতি পাঞ্জাবি — স্লিম বডি ও হাতার নকশায় পরিচ্ছন্ন উপস্থিতি।',
  },
  p12: {
    name: 'মিস্ট ব্লু লিনেন পাঞ্জাবি',
    shortDescription: 'শান্ত সকালের জন্য কোমল মিস্ট-ব্লু লিনেন।',
    description: 'হালকা ওয়াশড লিনেন ব্লেন্ডে কোমল আকাশি ছোঁয়া। আরামদায়ক ও বাতাস চলাচলযোগ্য।',
  },
}

const bnCollections: Record<string, { name: string; kicker: string; description: string }> = {
  festive: {
    name: 'উৎসব সংস্করণ',
    kicker: 'জ্যাকার্ড ও সিল্ক ব্লেন্ড',
    description: 'বিয়ে, দাওয়াত এবং ঈদের সকালের জন্য সূক্ষ্ম জ্যাকার্ড বুনন ও মৃদু দ্যুতি।',
  },
  everyday: {
    name: 'প্রতিদিনের সুতি',
    kicker: 'সুতি · লিনেন · খাদি',
    description: 'বাতাস চলাচলযোগ্য কাপড় এবং আরামদায়ক কাট — রোজকার জীবনের জন্য পাঞ্জাবি।',
  },
  signature: {
    name: 'সিগনেচার সিল্ক ব্লেন্ড',
    kicker: 'বুননের বিশেষত্ব',
    description: 'আমাদের সবচেয়ে নিখুঁত পোশাক: মসৃণ সিল্ক ব্লেন্ড, টেইলার্ড লাইন ও যত্নশীল ডিটেইল।',
  },
  'new-arrivals': {
    name: 'নতুন আগমন',
    kicker: 'নতুন সংযোজন',
    description: 'বুনন ওয়ার্ডরোবের সাম্প্রতিকতম সংযোজন — এই মৌসুমের নতুন কাপড় ও পরিমিত রং।',
  },
}

const bnDistricts: Record<string, string> = {
  Bagerhat: 'বাগেরহাট', Bandarban: 'বান্দরবান', Barguna: 'বরগুনা', Barishal: 'বরিশাল', Bhola: 'ভোলা',
  Bogura: 'বগুড়া', Brahmanbaria: 'ব্রাহ্মণবাড়িয়া', Chandpur: 'চাঁদপুর', 'Chapai Nawabganj': 'চাঁপাইনবাবগঞ্জ',
  Chattogram: 'চট্টগ্রাম', Chuadanga: 'চুয়াডাঙ্গা', "Cox's Bazar": 'কক্সবাজার', Cumilla: 'কুমিল্লা',
  Dhaka: 'ঢাকা', Dinajpur: 'দিনাজপুর', Faridpur: 'ফরিদপুর', Feni: 'ফেনী', Gaibandha: 'গাইবান্ধা',
  Gazipur: 'গাজীপুর', Gopalganj: 'গোপালগঞ্জ', Habiganj: 'হবিগঞ্জ', Jamalpur: 'জামালপুর',
  Jashore: 'যশোর', Jhalokathi: 'ঝালকাঠি', Jhenaidah: 'ঝিনাইদহ', Joypurhat: 'জয়পুরহাট',
  Khagrachhari: 'খাগড়াছড়ি', Khulna: 'খুলনা', Kishoreganj: 'কিশোরগঞ্জ', Kurigram: 'কুড়িগ্রাম',
  Kushtia: 'কুষ্টিয়া', Lakshmipur: 'লক্ষ্মীপুর', Lalmonirhat: 'লালমনিরহাট', Madaripur: 'মাদারীপুর',
  Magura: 'মাগুরা', Manikganj: 'মানিকগঞ্জ', Meherpur: 'মেহেরপুর', Moulvibazar: 'মৌলভীবাজার',
  Munshiganj: 'মুন্সীগঞ্জ', Mymensingh: 'ময়মনসিংহ', Naogaon: 'নওগাঁ', Narail: 'নড়াইল',
  Narayanganj: 'নারায়ণগঞ্জ', Narsingdi: 'নরসিংদী', Natore: 'নাটোর', Netrokona: 'নেত্রকোনা',
  Nilphamari: 'নীলফামারী', Noakhali: 'নোয়াখালী', Pabna: 'পাবনা', Panchagarh: 'পঞ্চগড়',
  Patuakhali: 'পটুয়াখালী', Pirojpur: 'পিরোজপুর', Rajbari: 'রাজবাড়ী', Rajshahi: 'রাজশাহী',
  Rangamati: 'রাঙামাটি', Rangpur: 'রংপুর', Satkhira: 'সাতক্ষীরা', Shariatpur: 'শরীয়তপুর',
  Sherpur: 'শেরপুর', Sirajganj: 'সিরাজগঞ্জ', Sunamganj: 'সুনামগঞ্জ', Sylhet: 'সিলেট',
  Tangail: 'টাঙ্গাইল', Thakurgaon: 'ঠাকুরগাঁও',
}

export const bnColorFamilyLabels: Record<string, string> = {
  ivory: 'আইভরি ও সাদা',
  sand: 'বালু ও মাটি রং',
  forest: 'ফরেস্ট ও জলপাই',
  red: 'মেরুন',
  blue: 'নীল',
  charcoal: 'চারকোল ও কালো',
}

export const bnPriceRangeLabels: Record<string, string> = {
  u3500: '৳৩,৫০০-এর নিচে',
  '3500-5000': '৳৩,৫০০ – ৳৫,০০০',
  '5000-7000': '৳৫,০০০ – ৳৭,০০০',
  o7000: '৳৭,০০০-এর ওপরে',
}

export const bnSortLabels: Record<string, string> = {
  featured: 'বাছাইকৃত',
  newest: 'সর্বশেষ',
  'discount-desc': 'ছাড়: বেশি থেকে কম',
  'price-asc': 'দাম: কম থেকে বেশি',
  'price-desc': 'দাম: বেশি থেকে কম',
}

export function localizeFabric(fabric: Fabric, lang: Lang): string {
  return lang === 'bn' ? (bnFabrics[fabric] ?? fabric) : fabric
}

export function localizeColor(id: string, fallback: string, lang: Lang): string {
  return lang === 'bn' ? (bnColors[id] ?? fallback) : fallback
}

export function localizeFit(fit: string, lang: Lang): string {
  return lang === 'bn' ? (bnFits[fit] ?? fit) : fit
}

export function localizeBadge(badge: string | undefined, lang: Lang): string | undefined {
  if (!badge) return undefined
  return lang === 'bn' ? (bnBadges[badge] ?? badge) : badge
}

const bnCategories: Record<string, string> = { Panjabi: 'পাঞ্জাবি' }

/** Called by the live-content layer for every dashboard category / product / collection. */
export function registerCategory(_id: string, en: string, bn: string) { if (en) bnCategories[en] = bn || en }
export function registerBnProduct(id: string, t: { name: string; shortDescription: string; description: string }) { bnProducts[id] = t }
export function registerBnCollection(slug: string, t: { name: string; kicker: string; description: string }) { bnCollections[slug] = t }

export function localizeCategory(category: string, lang: Lang): string {
  if (lang !== 'bn') return category
  return bnCategories[category] ?? category
}

export function localizeProduct(p: Product, lang: Lang) {
  if (lang === 'en') {
    return {
      name: p.name,
      category: p.category,
      fabric: p.fabric,
      fit: p.fit,
      badge: p.badge,
      shortDescription: p.shortDescription,
      description: p.description,
      care: p.care,
    }
  }
  const t = bnProducts[p.id]
  return {
    name: t?.name ?? p.name,
    category: localizeCategory(p.category, 'bn'),
    fabric: localizeFabric(p.fabric, 'bn'),
    fit: localizeFit(p.fit, 'bn'),
    badge: localizeBadge(p.badge, 'bn'),
    shortDescription: t?.shortDescription ?? p.shortDescription,
    description: t?.description ?? p.description,
    care: bnCareMap[p.fabric] ?? p.care,
  }
}

export function localizeCollection(c: Pick<Collection, 'slug' | 'name' | 'kicker' | 'description'>, lang: Lang) {
  if (lang === 'en') return { name: c.name, kicker: c.kicker, description: c.description }
  return bnCollections[c.slug] ?? { name: c.name, kicker: c.kicker, description: c.description }
}

export function localizeDistrict(d: string, lang: Lang): string {
  return lang === 'bn' ? (bnDistricts[d] ?? d) : d
}

export function getPrimaryNav(lang: Lang, base: NavItem[]): NavItem[] {
  if (lang === 'en') return base
  const nav = bnPrimaryNav()
  const links = liveCategories.navBn
  const g = nav[1]?.mega?.groups[0]
  if (links && g) g.links = links
  return nav
}

function bnPrimaryNav(): NavItem[] {
  return [
    { label: 'নতুন আগমন', href: '/collections/new-arrivals' },
    {
      label: 'পুরুষদের পোশাক',
      href: '/shop',
      mega: {
        groups: [
          {
            title: 'পোশাক',
            links: [
              { label: 'পাঞ্জাবি', href: '/shop/panjabi' },
              { label: 'শার্ট — শীঘ্রই আসছে', href: '/shop' },
              { label: 'পোলো — শীঘ্রই আসছে', href: '/shop' },
              { label: 'সব দেখুন', href: '/shop' },
            ],
          },
          {
            title: 'কাপড় অনুযায়ী দেখুন',
            links: [
              { label: 'সুতি', href: '/shop?fabric=Cotton' },
              { label: 'লিনেন ব্লেন্ড', href: '/shop?fabric=Linen+Blend' },
              { label: 'জ্যাকার্ড', href: '/shop?fabric=Jacquard' },
              { label: 'সিল্ক ব্লেন্ড', href: '/shop?fabric=Silk+Blend' },
            ],
          },
        ],
        feature: {
          title: 'উৎসব সংস্করণ',
          caption: 'মৌসুমের জন্য আইভরি, ফরেস্ট ও জ্যাকার্ড',
          href: '/collections/festive',
          imageKey: 'featured',
        },
      },
    },
    {
      label: 'পাঞ্জাবি',
      href: '/shop/panjabi',
      mega: {
        groups: [
          {
            title: 'পাঞ্জাবি',
            links: [
              { label: 'সব পাঞ্জাবি', href: '/shop/panjabi' },
              { label: 'প্রতিদিনের সুতি', href: '/collections/everyday' },
              { label: 'উৎসব জ্যাকার্ড', href: '/collections/festive' },
              { label: 'সিগনেচার সিল্ক ব্লেন্ড', href: '/collections/signature' },
            ],
          },
          {
            title: 'রং অনুযায়ী দেখুন',
            links: [
              { label: 'আইভরি ও সাদা', href: '/shop/panjabi?color=ivory' },
              { label: 'ফরেস্ট ও জলপাই', href: '/shop/panjabi?color=forest' },
              { label: 'চারকোল ও কালো', href: '/shop/panjabi?color=charcoal' },
              { label: 'বালু ও স্টোন', href: '/shop/panjabi?color=sand' },
            ],
          },
        ],
        feature: {
          title: 'সিগনেচার সিল্ক ব্লেন্ড',
          caption: 'আমাদের সবচেয়ে নিখুঁত পাঞ্জাবি',
          href: '/collections/signature',
          imageKey: 'signatureSilk',
        },
      },
    },
    { label: 'সংগ্রহসমূহ', href: '/collections' },
    { label: 'আমাদের গল্প', href: '/our-story' },
  ]
}

export function getFooterNav(lang: Lang, base: NavGroup[]): NavGroup[] {
  if (lang === 'en') return base
  return [
    {
      title: 'শপ',
      links: [
        { label: 'নতুন আগমন', href: '/collections/new-arrivals' },
        { label: 'পাঞ্জাবি', href: '/shop/panjabi' },
        { label: 'সংগ্রহসমূহ', href: '/collections' },
        { label: 'অফারসমূহ', href: '/offers' },
        { label: 'উইশলিস্ট', href: '/wishlist' },
      ],
    },
    {
      title: 'সহায়তা',
      links: [
        { label: 'যোগাযোগ', href: '/contact' },
        { label: 'সাধারণ জিজ্ঞাসা', href: '/faq' },
        { label: 'ডেলিভারি তথ্য', href: '/shipping' },
        { label: 'রিটার্ন ও পরিবর্তন', href: '/returns' },
      ],
    },
    {
      title: 'বুনন',
      links: [
        { label: 'আমাদের গল্প', href: '/our-story' },
        { label: 'গোপনীয়তা নীতি', href: '/privacy' },
        { label: 'শর্তাবলী', href: '/terms' },
      ],
    },
  ]
}

export const bnDeliveryInfo = [
  { title: 'ডেলিভারি', body: 'ঢাকার ভেতরে ৳৮০ · ঢাকার বাইরে ৳১৫০ (ডেমো রেট)।' },
  { title: 'ক্যাশ অন ডেলিভারি', body: 'পণ্য হাতে পেয়ে নগদে মূল্য পরিশোধ করুন (ডেমো)।' },
  { title: 'সাইজ পরিবর্তন', body: 'ট্যাগসহ অব্যবহৃত পোশাকে সাইজ পরিবর্তনের সুযোগ — এক্সচেঞ্জ নীতিমালা দেখুন।' },
]

export const bnFaqs = [
  {
    group: 'অর্ডার ও পেমেন্ট',
    items: [
      { q: 'আমি কীভাবে অর্ডার করতে পারি?', a: 'পছন্দের পোশাক ব্যাগে যোগ করে ব্যাগ খুলুন এবং “চেকআউটে যান” বাটনে ক্লিক করুন। আপনার নাম, নম্বর ও ঠিকানা দিয়ে অর্ডার নিশ্চিত করুন। (এই ডেমোতে কোনো বাস্তব অর্ডার নেওয়া হয় না।)' },
      { q: 'কোন কোন পেমেন্ট পদ্ধতি গ্রহণ করা হয়?', a: 'শুরুতে ক্যাশ অন ডেলিভারি সুবিধা রাখা হয়েছে। পরবর্তী ধাপে অনলাইন পেমেন্ট যুক্ত করা হবে।' },
      { q: 'আমি কি অর্ডার পরিবর্তন বা বাতিল করতে পারব?', a: 'ডেলিভারি রওনা হওয়ার আগে দ্রুত আপনার অর্ডার নম্বরসহ আমাদের সাথে যোগাযোগ করলে আমরা সর্বোচ্চ সহায়তা করার চেষ্টা করব।' },
    ],
  },
  {
    group: 'ডেলিভারি',
    items: [
      { q: 'আপনারা কোথায় ডেলিভারি করেন?', a: 'আমরা সারা বাংলাদেশের ৬৪টি জেলায় ডেলিভারি করার পরিকল্পনা রেখেছি। চেকআউটে ডেলিভারি চার্জ প্রদর্শিত হবে।' },
      { q: 'ডেলিভারি পেতে কত সময় লাগে?', a: 'আপনার জেলা এবং কুরিয়ার সার্ভিসের ওপর সময় নির্ভর করে। চূড়ান্ত সময়সীমা আনুষ্ঠানিক চালুর আগে নিশ্চিত করা হবে।' },
    ],
  },
  {
    group: 'সাইজ ও যত্ন',
    items: [
      { q: 'সঠিক সাইজ কীভাবে বেছে নেব?', a: 'প্রতিটি পণ্যের পাতায় বিস্তারিত সাইজ গাইড রয়েছে। আপনার ভালো ফিটিং পাঞ্জাবির সাথে মাপ মিলিয়ে নিন।' },
      { q: 'পাঞ্জাবির যত্ন কীভাবে নেব?', a: 'প্রতিটি পণ্যের সাথেই যত্ন নেওয়ার নির্দেশনা দেওয়া আছে। সাধারণভাবে ঠান্ডা পানিতে আলতো করে ধুয়ে ছায়ায় শুকান এবং উল্টো পাশে ইস্ত্রি করুন।' },
    ],
  },
  {
    group: 'এক্সচেঞ্জ',
    items: [
      { q: 'আমি কি সাইজ পরিবর্তন করতে পারব?', a: 'ট্যাগ অক্ষত ও অব্যবহৃত থাকলে সাইজ পরিবর্তনের সুবিধা রাখা হয়েছে। বিস্তারিত জানতে রিটার্ন ও এক্সচেঞ্জ পাতাটি দেখুন।' },
    ],
  },
]

export const bnPolicies: Record<string, { title: string; intro: string; sections: ContentSection[] }> = {
  shipping: {
    title: 'ডেলিভারি তথ্য',
    intro: 'বুনন-এর ডেলিভারি ব্যবস্থা কীভাবে কাজ করবে। নিচের চার্জগুলো ডেমো মান এবং চূড়ান্ত চালুর আগে নিশ্চিত করা হবে।',
    sections: [
      { heading: 'ডেলিভারি এলাকা', body: ['কুরিয়ার পার্টনারদের মাধ্যমে বাংলাদেশের সব ৬৪টি জেলায় ডেলিভারি করার পরিকল্পনা রয়েছে।'] },
      { heading: 'ডেলিভারি চার্জ (ডেমো)', body: ['ঢাকার ভেতরে: ৳৮০।', 'ঢাকার বাইরে: ৳১৫০।', 'এক্সপ্রেস: ৳২০০।', '৳৬,০০০-এর বেশি অর্ডারে স্ট্যান্ডার্ড ডেলিভারি সম্পূর্ণ বিনামূল্যে (ডেমো নিয়ম)।'] },
      { heading: 'অর্ডার নিশ্চিতকরণ', body: ['অর্ডার করার পর ডেলিভারি পাঠানোর আগে আমাদের টিম আপনার নম্বরে কল করে তথ্য নিশ্চিত করতে পারে।'] },
      { heading: 'ট্র্যাকিং', body: ['কুরিয়ার ইন্টিগ্রেশন যুক্ত হলে অর্ডার ট্র্যাকিং তথ্য শেয়ার করা হবে।'] },
    ],
  },
  returns: {
    title: 'রিটার্ন ও এক্সচেঞ্জ',
    intro: 'পণ্য পরিবর্তন ও রিটার্নের খসড়া নীতিমালা — চূড়ান্ত চালুর আগে বুনন কর্তৃক নির্ধারিত হবে।',
    sections: [
      { heading: 'সাইজ পরিবর্তন', body: ['মূল ট্যাগ ও প্যাকেজিং অক্ষত থাকা অবস্থায় অব্যবহৃত পোশাকের সাইজ পরিবর্তন করা যাবে (স্টক সাপেক্ষে)।'] },
      { heading: 'ক্ষতিগ্রস্ত বা ভুল পণ্য', body: ['কোনো পণ্য ক্ষতিগ্রস্ত বা ভুল হলে অর্ডার নম্বর ও ছবিসহ আমাদের জানান, আমরা দ্রুত সমাধানের ব্যবস্থা করব।'] },
      { heading: 'অনুরোধের নিয়ম', body: ['যোগাযোগ পাতার মাধ্যমে আপনার অর্ডার নম্বর, পণ্যের নাম এবং কারণ উল্লেখ করে জানান।'] },
      { heading: 'অযোগ্য পণ্য', body: ['ব্যবহৃত, ধোয়া বা পরিবর্তিত পোশাক এবং ট্যাগবিহীন পণ্য এক্সচেঞ্জের আওতায় পড়বে না।'] },
    ],
  },
  privacy: {
    title: 'গোপনীয়তা নীতি',
    intro: 'বুনন কীভাবে আপনার ব্যক্তিগত তথ্য পরিচালনা করবে তার খসড়া সারাংশ। আনুষ্ঠানিক চালুর আগে এটি চূড়ান্ত করা হবে।',
    sections: [
      { heading: 'আমরা কী তথ্য সংগ্রহ করি', body: ['অর্ডার বা যোগাযোগের সময় আপনার দেওয়া নাম, মোবাইল নম্বর, ইমেইল (ঐচ্ছিক) ও ডেলিভারি ঠিকানা।'] },
      { heading: 'তথ্যের ব্যবহার', body: ['অর্ডার প্রক্রিয়াকরণ, ডেলিভারি, গ্রাহক সেবা এবং — শুধুমাত্র আপনি সম্মতি দিলে — নিউজলেটার পাঠানোর জন্য।'] },
      { heading: 'এই ডেমো', body: ['এই ডেমো স্টোরফ্রন্ট আপনার ব্যাগ, উইশলিস্ট ও সম্প্রতি দেখা পণ্য শুধু আপনার ব্রাউজারে (localStorage) রাখে। কোনো তথ্য সার্ভারে পাঠানো হয় না।'] },
      { heading: 'আপনার অধিকার', body: ['আপনি যেকোনো সময় আপনার তথ্য আপডেট বা মুছে ফেলার অনুরোধ করতে এবং ইমেইল থেকে আনসাবস্ক্রাইব করতে পারেন।'] },
    ],
  },
  terms: {
    title: 'শর্তাবলী',
    intro: 'বুনন ওয়েবসাইট ব্যবহারের খসড়া শর্তাবলী। আনুষ্ঠানিক চালুর আগে চূড়ান্ত করা হবে।',
    sections: [
      { heading: 'ওয়েবসাইট ব্যবহার', body: ['এই ওয়েবসাইট ব্যবহারের মাধ্যমে আপনি এই শর্তাবলীতে সম্মত হচ্ছেন। সকল ছবি ও কন্টেন্ট শুধুমাত্র ব্যক্তিগত ও অ-বাণিজ্যিক ব্যবহারের জন্য।'] },
      { heading: 'পণ্য ও মূল্য', body: ['মূল্য বাংলাদেশি টাকায় (৳) প্রদর্শিত। আমরা রং ও বিবরণ নিখুঁতভাবে দেখাতে সচেষ্ট, তবে ডিসপ্লেভেদে সামান্য পার্থক্য হতে পারে।'] },
      { heading: 'অর্ডার', body: ['বুনন অনুমোদন করলেই কেবল একটি অর্ডার নিশ্চিত বলে গণ্য হবে। স্টক না থাকলে বা অনিবার্য কারণে অর্ডার বাতিল করার অধিকার সংরক্ষিত।'] },
      { heading: 'ডেমো বিজ্ঞপ্তি', body: ['বর্তমান ওয়েবসাইটটি একটি ফ্রন্টএন্ড ডেমোনস্ট্রেশন। এখানে কোনো বাস্তব অর্ডার বা পেমেন্ট প্রক্রিয়া করা হয় না।'] },
    ],
  },
}

/** Localized search haystack tokens so typing in either Bangla or English matches products seamlessly. */
export function localizedSearchTokens(p: Product): string {
  const bn = bnProducts[p.id]
  const colorTerms = p.colors.map((c) => bnColors[c.id] ?? '').filter(Boolean)
  const colTerms = p.collectionSlugs.map((slug) => bnCollections[slug]?.name ?? '').filter(Boolean)
  return [
    bn?.name ?? '',
    bnFabrics[p.fabric] ?? '',
    bnFits[p.fit] ?? '',
    localizeCategory(p.category, 'bn'),
    ...colorTerms,
    ...colTerms,
  ].join(' ').toLowerCase()
}
