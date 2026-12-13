import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { collections } from '../../data/collections'
import { useLanguage } from '../../context/LanguageContext'
import { localizeCollection } from '../../i18n/catalog'
import { Img } from '../../components/common/Img'
import { Button } from '../../components/common/Button'
import { Reveal, ImageReveal } from '../../components/animations/Reveal'
import { formatNumber } from '../../utils/format'
import s from './FeaturedCollections.module.css'

export function FeaturedCollections() {
  const { lang, m } = useLanguage()

  return (
    <section className={s.section} aria-labelledby="collections-title">
      <div className={`container ${s.layout}`}>
        <Reveal className={s.intro}>
          <span className={`t-label ${s.kicker}`}>{m.home.collectionsKicker}</span>
          <h2 id="collections-title" className="t-display-m">
            {m.home.collectionsTitlePrefix}
            <em>{m.home.collectionsTitleEm}</em>
            {m.home.collectionsTitleSuffix}
          </h2>
          <p className={`t-body ${s.introText}`}>{m.home.collectionsIntro}</p>
          <Button to="/collections" variant="secondary" arrow>{m.home.collectionsCta}</Button>
        </Reveal>
        <div className={s.tiles}>
          {collections.filter((c) => c.showHome !== false).map((c, i) => {
            const loc = localizeCollection(c, lang)
            const idx = lang === 'bn' ? `০${formatNumber(i + 1, lang)}` : String(i + 1).padStart(2, '0')
            return (
              <Link key={c.slug} to={`/collections/${c.slug}`} className={s.tile}>
                <ImageReveal className={s.frame} delay={i * 0.12}>
                  <div className={s.zoom}><Img image={c.image} sizes="(min-width: 1024px) 22vw, 74vw" fill /></div>
                </ImageReveal>
                <Reveal className={s.meta} delay={0.2 + i * 0.12}>
                  <span className={s.tileKicker}>{idx} — {loc.kicker}</span>
                  <h3 className={s.tileName}>{loc.name}</h3>
                  <span className={`link-underline ${s.tileCta}`}>{m.home.explore} <ArrowRight size={14} aria-hidden /></span>
                </Reveal>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
