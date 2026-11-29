import { useParams } from 'react-router'
import { getCollection } from '../data/collections'
import { productsInCollection } from '../data/products'
import { images } from '../data/images'
import { Img } from '../components/common/Img'
import { Breadcrumbs } from '../components/common/PageHeader'
import { CategoryNav } from '../components/collection/CategoryNav'
import { ProductListing } from '../components/collection/ProductListing'
import { ImageReveal, Reveal } from '../components/animations/Reveal'
import { NotFoundPage } from './NotFoundPage'
import { usePageTitle } from '../hooks/usePageTitle'
import s from './CollectionPage.module.css'

const newArrivalsMeta = {
  slug: 'new-arrivals', name: 'New Arrivals', kicker: 'Just in',
  description: 'The latest additions to the BUNON wardrobe — fresh fabrics and quiet colours for the season.',
  image: images.heroPortrait,
}

export default function CollectionPage() {
  const { slug = '' } = useParams()
  const collection = slug === 'new-arrivals' ? newArrivalsMeta : getCollection(slug)
  usePageTitle(collection?.name)
  if (!collection) return <NotFoundPage />
  const items = productsInCollection(slug)
  return (
    <>
      <section className={`container ${s.hero}`}>
        <div className={s.copy}>
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Collections', href: '/collections' }, { label: collection.name }]} />
          <Reveal>
            <span className={`t-label ${s.kicker}`}>{collection.kicker}</span>
            <h1 className="t-display-l">{collection.name}</h1>
            <p className={`t-body-l ${s.intro}`}>{collection.description}</p>
            <p className={s.count}>{items.length} pieces</p>
          </Reveal>
        </div>
        <ImageReveal className={s.media}><Img image={collection.image} fill priority sizes="(min-width: 1024px) 45vw, 100vw" /></ImageReveal>
      </section>
      <CategoryNav />
      <ProductListing products={items} />
    </>
  )
}
