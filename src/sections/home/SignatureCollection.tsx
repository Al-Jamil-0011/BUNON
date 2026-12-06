import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { motion } from 'motion/react'
import { ArrowRight, ChevronLeft, ChevronRight, Eye, Heart } from 'lucide-react'
import type { Product, Size } from '../../types'
import { useLanguage } from '../../context/LanguageContext'
import { useStore } from '../../context/StoreContext'
import { productsInCollection } from '../../data/products'
import { localizeColor, localizeProduct } from '../../i18n/catalog'
import { Img } from '../../components/common/Img'
import { ThreadLines } from '../../components/animations/ThreadLines'
import { ease } from '../../theme/motion'
import { cx, formatBDT } from '../../utils/format'
import s from './SignatureCollection.module.css'

export type SignatureCollectionProps = {
  eyebrow?: string
  headlinePrefix?: string
  headlineEm?: string
  headlineSuffix?: string
  description?: string
  cta?: { label: string; href: string }
  featuredCaption?: string
  quickViewLabel?: string
  products?: Product[]
}

/**
 * Editorial "The Signature Collection" spotlight rail:
 * compact 80-90vh desktop height, 4 staggered spotlight cards (Card 1 featured),
 * quick-view + size-chip hover overlay, and a 1.3-card mobile snap carousel.
 */
export function SignatureCollection({
  eyebrow,
  headlinePrefix,
  headlineEm,
  headlineSuffix,
  description,
  cta,
  featuredCaption,
  quickViewLabel,
  products: productsProp,
}: SignatureCollectionProps = {}) {
  const { lang, m } = useLanguage()
  const { addToCart, toggleWishlist, isWishlisted, setCartOpen, notify } = useStore()
  const railRef = useRef<HTMLDivElement>(null)
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(true)

  const items = (productsProp ?? productsInCollection('signature')).slice(0, 4)
  const resolvedEyebrow = eyebrow ?? m.home.signatureKicker
  const resolvedPrefix = headlinePrefix ?? m.home.signatureTitlePrefix
  const resolvedEm = headlineEm ?? m.home.signatureTitleEm
  const resolvedSuffix = headlineSuffix ?? m.home.signatureTitleSuffix
  const resolvedDesc = description ?? m.home.signatureBody
  const resolvedCta = cta ?? { label: m.home.signatureCta, href: '/collections/signature' }
  const resolvedFeaturedNote = featuredCaption ?? m.home.signatureFeaturedNote
  const resolvedQuickView = quickViewLabel ?? m.home.signatureQuickView

  const syncScrollButtons = useCallback(() => {
    const el = railRef.current
    if (!el) return
    setCanPrev(el.scrollLeft > 4)
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4)
  }, [])

  useEffect(() => {
    syncScrollButtons()
    window.addEventListener('resize', syncScrollButtons, { passive: true })
    return () => window.removeEventListener('resize', syncScrollButtons)
  }, [syncScrollButtons, items.length])

  const nudgeRail = (dir: -1 | 1) => {
    const el = railRef.current
    if (!el) return
    const step = Math.max(260, Math.round(el.clientWidth * 0.45))
    el.scrollBy({ left: dir * step, behavior: 'smooth' })
  }

  const handleQuickSize = (product: Product, size: Size) => {
    const loc = localizeProduct(product, lang)
    addToCart(product.id, product.colors[0].id, size)
    notify(m.common.addedToBagNotify(loc.name, size))
    setCartOpen(true)
  }

  return (
    <section className={s.section} data-surface="brand" aria-labelledby="signature-title">
      <ThreadLines className={s.threads} tone="brass" density={3} />
      <div className={`container ${s.inner}`}>
        <motion.div
          className={s.header}
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '0px 0px -8% 0px' }}
          transition={{ duration: 0.6, ease: ease.silk }}
        >
          <div className={s.headerCopy}>
            <span className={s.eyebrow}>{resolvedEyebrow}</span>
            <h2 id="signature-title" className={s.headline}>
              {resolvedPrefix}
              <em>{resolvedEm}</em>
              {resolvedSuffix}
            </h2>
            <p className={s.description}>{resolvedDesc}</p>
          </div>

          <div className={s.headerControls}>
            <Link to={resolvedCta.href} className={s.ctaLink}>
              <span>{resolvedCta.label}</span>
              <ArrowRight aria-hidden />
            </Link>
            <div className={s.arrows} aria-label={m.home.newArrivalsCarouselLabel}>
              <button
                type="button"
                className={s.arrowBtn}
                onClick={() => nudgeRail(-1)}
                disabled={!canPrev}
                aria-label={m.home.carouselLeft}
              >
                <ChevronLeft aria-hidden />
              </button>
              <button
                type="button"
                className={s.arrowBtn}
                onClick={() => nudgeRail(1)}
                disabled={!canNext}
                aria-label={m.home.carouselRight}
              >
                <ChevronRight aria-hidden />
              </button>
            </div>
          </div>
        </motion.div>

        <div
          ref={railRef}
          className={s.rail}
          onScroll={syncScrollButtons}
        >
          {items.map((product, idx) => {
            const loc = localizeProduct(product, lang)
            const [primary, secondary] = product.images
            const unavailable = new Set(product.unavailableSizes ?? [])
            const wished = isWishlisted(product.id)
            const href = `/product/${product.slug}`
            const savings =
              product.compareAtPrice && product.compareAtPrice > product.price
                ? product.compareAtPrice - product.price
                : 0
            const badgeText = !product.inStock ? m.common.soldOut : loc.badge
            const isGoldBadge = product.badge === 'Signature' || product.badge === 'Festive Edit'
            const isFeatured = idx === 0
            const isStaggered = idx % 2 === 1

            return (
              <motion.div
                key={product.id}
                className={cx(
                  s.cardWrap,
                  isFeatured && s.cardFeatured,
                  isStaggered && s.cardStaggered,
                )}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '0px 0px -8% 0px' }}
                transition={{ duration: 0.6, delay: idx * 0.07, ease: ease.silk }}
              >
                <article className={s.card} aria-labelledby={`sig-${product.id}`}>
                  <div className={s.media}>
                    <Link to={href} className={s.mediaLink} tabIndex={-1} aria-hidden>
                      <div className={cx(s.layer, s.primary)}>
                        <Img image={primary} sizes="(min-width: 1024px) 25vw, 76vw" fill />
                      </div>
                      {secondary ? (
                        <div className={cx(s.layer, s.secondary)}>
                          <Img image={secondary} sizes="(min-width: 1024px) 25vw, 76vw" alt="" fill />
                        </div>
                      ) : null}
                    </Link>

                    {badgeText ? (
                      <span className={cx(s.badge, isGoldBadge ? s.badgeGold : s.badgeIvory)}>
                        {badgeText}
                      </span>
                    ) : null}

                    <button
                      type="button"
                      className={cx(s.wishBtn, wished && s.wishOn)}
                      aria-pressed={wished}
                      aria-label={wished ? m.common.removeFromWishlist(loc.name) : m.common.saveToWishlist(loc.name)}
                      onClick={() => {
                        toggleWishlist(product.id)
                        notify(wished ? m.common.removedFromWishlist : m.common.savedToWishlist)
                      }}
                    >
                      <Heart aria-hidden />
                    </button>

                    {isFeatured && resolvedFeaturedNote ? (
                      <p className={s.featuredNote}>{resolvedFeaturedNote}</p>
                    ) : null}

                    {product.inStock ? (
                      <div className={s.quickOverlay} role="group" aria-label={`${m.common.quickAdd} ${loc.name}`}>
                        <div className={s.quickTop}>
                          <Link to={href} className={s.quickViewLink}>
                            <Eye size={13} aria-hidden />
                            <span>{resolvedQuickView}</span>
                          </Link>
                        </div>
                        <div className={s.quickSizes}>
                          {product.sizes.map((size) => (
                            <button
                              key={size}
                              type="button"
                              className={s.sizeChip}
                              disabled={unavailable.has(size)}
                              aria-label={m.common.addSizeAria(size, unavailable.has(size))}
                              onClick={() => handleQuickSize(product, size)}
                            >
                              {size}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>

                  <div className={s.info}>
                    <span className={s.category}>{loc.category} · {loc.fabric}</span>
                    <h3 className={s.name} id={`sig-${product.id}`}>
                      <Link to={href}>{loc.name}</Link>
                    </h3>
                    <div className={s.priceRow}>
                      <span className={s.salePrice}>{formatBDT(product.price, lang)}</span>
                      {savings > 0 ? (
                        <>
                          <s className={s.oldPrice}>{formatBDT(product.compareAtPrice!, lang)}</s>
                          <span className={s.savePill}>{m.offers.saveAmount(formatBDT(savings, lang))}</span>
                        </>
                      ) : null}
                    </div>
                    <span
                      className={s.swatches}
                      role="img"
                      aria-label={m.common.availableIn(
                        product.colors.map((c) => localizeColor(c.id, c.name, lang)).join(', '),
                      )}
                    >
                      {product.colors.slice(0, 4).map((c) => (
                        <span key={c.id} className={s.swatch} style={{ background: c.hex }} />
                      ))}
                    </span>
                  </div>
                </article>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
