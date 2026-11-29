import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { newArrivals, products } from '../../data/products'
import { useLanguage } from '../../context/LanguageContext'
import { SectionHeader } from '../../components/common/SectionHeader'
import { CinematicProductCarousel } from '../../components/product/CinematicProductCarousel'

export function NewArrivals() {
  const { m } = useLanguage()
  // Newest first, then fill the cinema strip with recent catalogue pieces.
  const fresh = newArrivals()
  const rest = [...products].filter((p) => !fresh.includes(p)).sort((a, b) => b.addedAt.localeCompare(a.addedAt))
  const list = [...fresh, ...rest].slice(0, 8)
  return (
    <section className="section" style={{ paddingTop: 0, paddingBottom: 'clamp(1.75rem, 2.5vw, 2.75rem)' }} aria-labelledby="new-title">
      <div className="container">
        <SectionHeader
          id="new-title"
          kicker={m.home.newArrivalsKicker}
          title={<>{m.home.newArrivalsTitlePrefix}<em>{m.home.newArrivalsTitleEm}</em></>}
          intro={m.home.newArrivalsIntro}
          action={<Link to="/collections/new-arrivals" className="link-underline">{m.home.newArrivalsCta} <ArrowRight size={14} aria-hidden /></Link>}
        />
      </div>
      <CinematicProductCarousel products={list} label={m.home.newArrivalsCarouselLabel} />
    </section>
  )
}
