import type { Collection } from '../types'
import { images } from './images'

/**
 * DASHBOARD TARGET SHAPE (API migration):
 * Collection: { slug, name_en, name_bn, kicker_en, kicker_bn, description_en, description_bn, image }
 */

export const collections: Collection[] = [
  {
    slug: 'festive', name: 'The Festive Edit', kicker: 'Jacquard & Silk Blend',
    description: 'Tonal jacquards and gentle lustres for celebrations, weddings and Eid mornings.',
    image: images.festiveJacquard,
  },
  {
    slug: 'everyday', name: 'Everyday Cotton', kicker: 'Cotton · Linen · Khadi',
    description: 'Breathable fabrics and relaxed cuts — Panjabi for the way you live every day.',
    image: images.everydayCotton,
  },
  {
    slug: 'signature', name: 'Signature Silk Blend', kicker: 'The BUNON signature',
    description: 'Our most refined pieces: fluid silk blends, tailored lines, considered details.',
    image: images.signatureSilk,
  },
]

export const getCollection = (slug: string) => collections.find((c) => c.slug === slug)
