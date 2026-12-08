/**
 * Editable brand & site copy. All marketing text lives here so the business
 * owner can change it without touching components.
 * NOTE: Service statements below are DEMO placeholders — confirm real policies
 * (delivery areas, exchange window, payment options) before launch.
 *
 * DASHBOARD TARGET SHAPE (API migration):
 * SiteConfig: { name_en, name_bn, tagline_en, tagline_bn, announcement_en[], announcement_bn[], ... }
 */
export const site = {
  name: 'BUNON',
  nameBangla: 'বুনন',
  tagline: 'Woven with Intention.',
  announcement: [
    'Cash on delivery across Bangladesh',
    'The Festive Edit — now live',
    'Easy size exchange on unworn pieces',
  ],
  hero: {
    kicker: 'The Festive Edit',
    // Each entry renders as one masked line; the last word is set in italic forest.
    titleLines: ['Rooted in', 'Tradition.', 'Refined for', 'Today.'],
    body: 'Discover contemporary elegance through thoughtfully presented fashion.',
    primaryCta: { label: 'Explore Collection', href: '/shop' },
    secondaryCta: { label: 'Discover BUNON', href: '/our-story' },
  },
  story: {
    kicker: 'বুনন — to weave',
    statement: 'Every thread is a decision. Every garment, a quiet conversation between tradition and the way we live now.',
    body: 'BUNON began with a single garment — the Panjabi — and a belief that it deserves the same care as any piece of modern menswear. Considered cuts, honest fabrics and details you notice the second time you look.',
    cta: { label: 'Read our story', href: '/our-story' },
  },
  campaign: {
    kicker: 'Campaign',
    title: 'Quiet Festivity',
    body: 'Soft ivories, deep forest and the gentle sheen of jacquard — a wardrobe for gatherings that matter.',
    cta: { label: 'Shop the Festive Edit', href: '/collections/festive' },
  },
  craft: {
    kicker: 'The BUNON standard',
    title: 'Made to be noticed up close.',
    // Brand principles (intentions, not production claims) — edit freely.
    pillars: [
      { title: 'Fabric first', body: 'We start every piece with the cloth — how it falls, breathes and ages — before we decide on a single seam.' },
      { title: 'A considered cut', body: 'Proportions refined for the modern frame: cleaner shoulders, measured lengths and room to move.' },
      { title: 'Details that last', body: 'Collars, plackets and buttons chosen to look as good on the hundredth wear as on the first.' },
    ],
  },
  services: [
    { title: 'Cash on Delivery', body: 'Pay when your order arrives.' },
    { title: 'Nationwide Delivery', body: 'Delivered to every district.' },
    { title: 'Easy Exchange', body: 'Size exchange on unworn pieces.' },
  ],
  newsletter: {
    title: 'Letters from the loom',
    body: 'New collections, styling notes and early access — a few times a season, never more.',
  },
  contact: {
    email: 'hello@bunon.example',
    phone: '+880 1X00-000000',
    address: 'Dhaka, Bangladesh',
    chat: {
      /** Digits with country code when ready, e.g. '88017XXXXXXXX' (leave empty while placeholder). */
      whatsappNumber: '',
      whatsappPrefill: 'Hello BUNON, I would like some help.',
      /** Facebook Page username/ID or full m.me URL when ready (leave empty while placeholder). */
      messengerUsername: '',
    },
  },
  social: [
    { label: 'Instagram', href: 'https://instagram.com' },
    { label: 'Facebook', href: 'https://facebook.com' },
    { label: 'YouTube', href: 'https://youtube.com' },
  ],
} as const
