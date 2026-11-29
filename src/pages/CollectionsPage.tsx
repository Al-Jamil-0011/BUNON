import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { collections } from '../data/collections'
import { productsInCollection } from '../data/products'
import { PageHeader } from '../components/common/PageHeader'
import { Img } from '../components/common/Img'
import { ImageReveal, Reveal } from '../components/animations/Reveal'
import { usePageTitle } from '../hooks/usePageTitle'
import s from './CollectionsPage.module.css'

export default function CollectionsPage() {
  usePageTitle('Collections')
  return (
    <>
      <PageHeader crumbs={[{ label: 'Collections' }]} kicker="Edited with intention" title={<>Our <em>collections</em></>} intro="Each collection is a point of view — on fabric, on occasion, on how a Panjabi should feel." />
      <div className={`container ${s.list}`}>
        {collections.map((c, i) => (
          <Link key={c.slug} to={`/collections/${c.slug}`} className={s.row}>
            <ImageReveal className={s.media}><div className={s.zoom}><Img image={c.image} fill sizes="(min-width: 1024px) 50vw, 100vw" /></div></ImageReveal>
            <Reveal className={s.text}>
              <span className={s.index}>{String(i + 1).padStart(2, '0')}</span>
              <span className={`t-label ${s.kicker}`}>{c.kicker}</span>
              <h2 className="t-display-m">{c.name}</h2>
              <p className={s.desc}>{c.description}</p>
              <span className="link-underline">Explore {productsInCollection(c.slug).length} pieces <ArrowRight size={14} aria-hidden /></span>
            </Reveal>
          </Link>
        ))}
      </div>
    </>
  )
}
