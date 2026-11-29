import { Hero } from '../sections/home/Hero'
import { FeaturedCollections } from '../sections/home/FeaturedCollections'
import { NewArrivals } from '../sections/home/NewArrivals'
import { SignatureCollection } from '../sections/home/SignatureCollection'
import { EditorialStory } from '../sections/home/EditorialStory'
import { Campaign } from '../sections/home/Campaign'
import { ProductDiscovery } from '../sections/home/ProductDiscovery'
import { Craftsmanship } from '../sections/home/Craftsmanship'
import { Newsletter } from '../sections/home/Newsletter'

export function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedCollections />
      <NewArrivals />
      <SignatureCollection />
      <EditorialStory />
      <Campaign />
      <ProductDiscovery />
      <Craftsmanship />
      <Newsletter />
    </>
  )
}
