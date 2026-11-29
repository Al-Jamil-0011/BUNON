import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { newArrivals, products } from '../../data/products'
import { SectionHeader } from '../../components/common/SectionHeader'
import { ProductRail } from '../../components/product/ProductRail'

export function NewArrivals() {
  // Newest first, then fill the rail with recent catalogue pieces.
  const fresh = newArrivals()
  const rest = [...products].filter((p) => !fresh.includes(p)).sort((a, b) => b.addedAt.localeCompare(a.addedAt))
  const list = [...fresh, ...rest].slice(0, 8)
  return (
    <section className="section" style={{ paddingTop: 0 }} aria-labelledby="new-title">
      <div className="container">
        <SectionHeader
          id="new-title"
          kicker="Just in"
          title={<>New <em>arrivals</em></>}
          intro="Fresh pieces for the season — considered fabrics in a quiet, versatile palette."
          action={<Link to="/collections/new-arrivals" className="link-underline">View all new arrivals <ArrowRight size={14} aria-hidden /></Link>}
        />
        <ProductRail products={list} label="New arrivals" />
      </div>
    </section>
  )
}
