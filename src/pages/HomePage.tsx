import type { ComponentType } from 'react'
import { Hero } from '../sections/home/Hero'
import { FestiveOfferBanner } from '../sections/home/FestiveOfferBanner'
import { FeaturedCollections } from '../sections/home/FeaturedCollections'
import { NewArrivals } from '../sections/home/NewArrivals'
import { SignatureCollection } from '../sections/home/SignatureCollection'
import { EditorialStory } from '../sections/home/EditorialStory'
import { Campaign } from '../sections/home/Campaign'
import { ProductDiscovery } from '../sections/home/ProductDiscovery'
import { OffersShowcase } from '../sections/home/OffersShowcase'
import { Craftsmanship } from '../sections/home/Craftsmanship'
import { Newsletter } from '../sections/home/Newsletter'
import { campaign, homeSections } from '../data/live'

/** Section keys match Dashboard → Home page → Sections (order + show/hide). */
const SECTIONS: Record<string, ComponentType> = {
  hero: Hero,
  festiveBanner: FestiveOfferBanner,
  featured: FeaturedCollections,
  newArrivals: NewArrivals,
  signature: SignatureCollection,
  story: EditorialStory,
  campaign: Campaign,
  discovery: ProductDiscovery,
  offers: OffersShowcase,
  craft: Craftsmanship,
}

export function HomePage() {
  return (
    <>
      {homeSections
        .filter((s) => s.on && SECTIONS[s.key] && !(s.key === 'campaign' && !campaign.on))
        .map((s) => {
          const C = SECTIONS[s.key]
          return <C key={s.key} />
        })}
      <Newsletter />
    </>
  )
}
