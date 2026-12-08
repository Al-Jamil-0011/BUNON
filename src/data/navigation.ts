import type { NavItem, NavGroup } from '../types'

/**
 * DASHBOARD TARGET SHAPE (API migration):
 * NavItem: { label_en, label_bn, href, comingSoon?: boolean, mega?: { groups, feature } }
 */

export const primaryNav: NavItem[] = [
  { label: 'New Arrivals', href: '/collections/new-arrivals' },
  {
    label: 'Men',
    href: '/shop',
    mega: {
      groups: [
        {
          title: 'Clothing',
          links: [
            { label: 'Panjabi', href: '/shop/panjabi' },
            { label: 'Shirts — coming soon', href: '/shop' },
            { label: 'Polos — coming soon', href: '/shop' },
            { label: 'View all', href: '/shop' },
          ],
        },
        {
          title: 'Shop by fabric',
          links: [
            { label: 'Cotton', href: '/shop?fabric=Cotton' },
            { label: 'Linen Blend', href: '/shop?fabric=Linen+Blend' },
            { label: 'Jacquard', href: '/shop?fabric=Jacquard' },
            { label: 'Silk Blend', href: '/shop?fabric=Silk+Blend' },
          ],
        },
      ],
      feature: { title: 'The Festive Edit', caption: 'Ivory, forest and jacquard for the season', href: '/collections/festive', imageKey: 'featured' },
    },
  },
  {
    label: 'Panjabi',
    href: '/shop/panjabi',
    mega: {
      groups: [
        {
          title: 'Panjabi',
          links: [
            { label: 'All Panjabi', href: '/shop/panjabi' },
            { label: 'Everyday Cotton', href: '/collections/everyday' },
            { label: 'Festive Jacquard', href: '/collections/festive' },
            { label: 'Signature Silk Blend', href: '/collections/signature' },
          ],
        },
        {
          title: 'Shop by colour',
          links: [
            { label: 'Ivory & White', href: '/shop/panjabi?color=ivory' },
            { label: 'Forest & Olive', href: '/shop/panjabi?color=forest' },
            { label: 'Charcoal & Ink', href: '/shop/panjabi?color=charcoal' },
            { label: 'Sand & Stone', href: '/shop/panjabi?color=sand' },
          ],
        },
      ],
      feature: { title: 'Signature Silk Blend', caption: 'Our most refined Panjabi', href: '/collections/signature', imageKey: 'signatureSilk' },
    },
  },
  { label: 'Collections', href: '/collections' },
  { label: 'Our Story', href: '/our-story' },
]

export const footerNav: NavGroup[] = [
  {
    title: 'Shop',
    links: [
      { label: 'New Arrivals', href: '/collections/new-arrivals' },
      { label: 'Panjabi', href: '/shop/panjabi' },
      { label: 'Collections', href: '/collections' },
      { label: 'Offers', href: '/offers' },
      { label: 'Wishlist', href: '/wishlist' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Contact', href: '/contact' },
      { label: 'FAQ', href: '/faq' },
      { label: 'Shipping', href: '/shipping' },
      { label: 'Returns & Exchange', href: '/returns' },
    ],
  },
  {
    title: 'BUNON',
    links: [
      { label: 'Our Story', href: '/our-story' },
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms & Conditions', href: '/terms' },
    ],
  },
]
