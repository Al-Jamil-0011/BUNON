import { useParams } from 'react-router'
import { getCollection } from '../data/collections'
import { productsInCollection } from '../data/products'
import { images } from '../data/images'
import { useLanguage } from '../context/LanguageContext'
import { localizeCollection } from '../i18n/catalog'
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
  const { lang, m } = useLanguage()
  const { slug = '' } = useParams()
  const collection = slug === 'new-arrivals' ? newArrivalsMeta : getCollection(slug)
  const loc = collection ? localizeCollection(collection, lang) : null
  usePageTitle(loc?.name)
  if (!collection || !loc) return <NotFoundPage />
  const items = productsInCollection(slug)
  return (
    <>
      <section className={`container ${s.hero}`}>
        <div className={s.copy}>
          <Breadcrumbs items={[{ label: m.common.home, href: '/' }, { label: lang === 'bn' ? 'সংগ্রহসমূহ' : 'Collections', href: '/collections' }, { label: loc.name }]} />
          <Reveal>
            <span className={`t-label ${s.kicker}`}>{loc.kicker}</span>
            <h1 className="t-display-l">{loc.name}</h1>
            <p className={`t-body-l ${s.intro}`}>{loc.description}</p>
            <p className={s.count}>{m.shop.piecesCount(items.length)}</p>
          </Reveal>
        </div>
        <ImageReveal className={s.media}><Img image={collection.image} fill priority sizes="(min-width: 1024px) 45vw, 100vw" /></ImageReveal>
      </section>
      <CategoryNav />
      <ProductListing products={items} />
    </>
  )
}
