import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { collections } from '../../data/collections'
import { Img } from '../../components/common/Img'
import { Button } from '../../components/common/Button'
import { Reveal, ImageReveal } from '../../components/animations/Reveal'
import s from './FeaturedCollections.module.css'

export function FeaturedCollections() {
  return (
    <section className={s.section} aria-labelledby="collections-title">
      <div className={`container ${s.layout}`}>
        <Reveal className={s.intro}>
          <span className={`t-label ${s.kicker}`}>Collections</span>
          <h2 id="collections-title" className="t-display-m">Three ways to wear the <em>Panjabi</em>.</h2>
          <p className={`t-body ${s.introText}`}>From breathable everyday cotton to the quiet lustre of silk blends — each collection is edited with the same intention.</p>
          <Button to="/collections" variant="secondary" arrow>All collections</Button>
        </Reveal>
        <div className={s.tiles}>
          {collections.map((c, i) => (
            <Link key={c.slug} to={`/collections/${c.slug}`} className={s.tile}>
              <ImageReveal className={s.frame} delay={i * 0.12}>
                <div className={s.zoom}><Img image={c.image} sizes="(min-width: 1024px) 22vw, 74vw" fill /></div>
              </ImageReveal>
              <Reveal className={s.meta} delay={0.2 + i * 0.12}>
                <span className={s.tileKicker}>{String(i + 1).padStart(2, '0')} — {c.kicker}</span>
                <h3 className={s.tileName}>{c.name}</h3>
                <span className={`link-underline ${s.tileCta}`}>Explore <ArrowRight size={14} aria-hidden /></span>
              </Reveal>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
