import { ArrowRight, Banknote, RefreshCw, Truck } from 'lucide-react'
import { Link } from 'react-router'
import { useLanguage } from '../../context/LanguageContext'
import { useStore } from '../../context/StoreContext'
import { images } from '../../data/images'
import { getProductBySlug, products } from '../../data/products'
import { bundle } from '../../data/live'
import { localizeProduct } from '../../i18n/catalog'
import { Button } from '../../components/common/Button'
import { Img } from '../../components/common/Img'
import { DisplayText } from '../../components/common/DisplayText'
import { ImageReveal, Reveal, RevealGroup, RevealItem } from '../../components/animations/Reveal'
import { formatBDT } from '../../utils/format'
import s from './OffersShowcase.module.css'

const trustIcons = [Banknote, RefreshCw, Truck]
const tileImages = [images.everydayCotton, images.festiveJacquard, images.craftMain]

/** Two in-stock pieces for the "pair" block — prefers the original duo, else the first available. */
function pickDuo() {
  const want = [getProductBySlug('ivory-jacquard-panjabi'), getProductBySlug('charcoal-cotton-panjabi')].filter((p) => p && p.inStock)
  const rest = products.filter((p) => p.inStock && !want.includes(p))
  return [...want, ...rest].slice(0, 2)
}

/** Curated offer edits row, 2+ Panjabi duo bundle block, and quiet service trust bar. */
export function OffersShowcase() {
  const { lang, m } = useLanguage()
  const { addToCart, notify, setCartOpen } = useStore()

  const duoItems = pickDuo().filter((p): p is NonNullable<typeof p> => !!p)

  const handleAddDuo = () => {
    for (const p of duoItems) {
      const size = p.sizes.find((z) => !(p.unavailableSizes ?? []).includes(z)) ?? p.sizes[0]
      addToCart(p.id, p.colors[0].id, size)
    }
    notify(m.offers.bundleAdded)
    setCartOpen(true)
  }

  return (
    <section className={s.section} aria-labelledby="curated-offers-title">
      <div className="container">
        <Reveal className={s.head}>
          <div>
            <span className={`t-label ${s.kicker}`}>{m.offers.curatedKicker}</span>
            <h2 id="curated-offers-title" className="t-display-m">
              {m.offers.curatedTitlePrefix}
              <em>{m.offers.curatedTitleEm}</em>
            </h2>
          </div>
          <Button to="/offers" variant="secondary" arrow>{m.offers.pageTitle}</Button>
        </Reveal>

        <RevealGroup className={s.tiles}>
          {m.offers.curatedTiles.map((tile, i) => (
            <RevealItem key={i}>
              <Link to={tile.href} className={s.tile}>
                <ImageReveal className={s.tileFrame} delay={i * 0.08}>
                  <Img image={tileImages[i % tileImages.length]} fill sizes="(min-width: 1024px) 30vw, 100vw" />
                </ImageReveal>
                <div className={s.tileMeta}>
                  <span className={`t-label ${s.tileKicker}`}>{tile.kicker}</span>
                  <h3 className={s.tileTitle}><DisplayText text={tile.title} /></h3>
                  <p className={s.tileDesc}>{tile.desc}</p>
                  <span className={s.tileLink}>{tile.cta} <ArrowRight size={14} aria-hidden /></span>
                </div>
              </Link>
            </RevealItem>
          ))}
        </RevealGroup>

        {bundle.on && duoItems.length === 2 ? (
          <Reveal className={s.bundle}>
            <div className={s.pair}>
              {duoItems.map((p, idx) => {
                const loc = localizeProduct(p, lang)
                return (
                  <div key={p.id} style={{ display: 'contents' }}>
                    <Link to={`/product/${p.slug}`} className={s.pairCard}>
                      <div className={s.pairImg}>
                        <Img image={p.images[0]} fill sizes="(min-width: 1024px) 18vw, 40vw" />
                      </div>
                      <span className={s.pairName}>{loc.name}</span>
                      <span className={s.pairPrice}>{formatBDT(p.price, lang)}</span>
                    </Link>
                    {idx === 0 ? <span className={s.plusBadge} aria-hidden>+</span> : null}
                  </div>
                )
              })}
            </div>

            <div className={s.bundleCopy}>
              <span className={s.bundleBadge}>{m.offers.bundleBadge}</span>
              <span className="t-label t-subtle">{m.offers.bundleKicker}</span>
              <h3 className={s.bundleTitle}>
                {m.offers.bundleTitlePrefix}
                <em>{m.offers.bundleTitleEm}</em>
              </h3>
              <p className={s.bundleBody}>{m.offers.bundleBody}</p>
              <Button arrow onClick={handleAddDuo}>{m.offers.bundleCta}</Button>
            </div>
          </Reveal>
        ) : null}

        <ul className={s.trust}>
          {m.offers.trustItems.map((item, i) => {
            const Icon = trustIcons[i % trustIcons.length]
            return (
              <li key={item.title} className={s.trustItem}>
                <Icon aria-hidden />
                <div>
                  <p className={s.trustTitle}>{item.title}</p>
                  <p className={s.trustDesc}>{item.desc}</p>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
