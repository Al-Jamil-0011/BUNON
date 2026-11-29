import { useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Heart, Plus } from 'lucide-react'
import type { Product, Size } from '../../types'
import { useLanguage } from '../../context/LanguageContext'
import { useStore } from '../../context/StoreContext'
import { localizeColor, localizeProduct } from '../../i18n/catalog'
import { Img } from '../common/Img'
import { Price } from '../common/Price'
import { Badge } from '../common/Badge'
import { CountdownDisplay } from '../common/PromoPrimitives'
import { cx, formatBDT, formatNumber } from '../../utils/format'
import s from './ProductCard.module.css'

type Props = { product: Product; priority?: boolean; sizes?: string }

export function ProductCard({ product, priority = false, sizes = '(min-width: 1024px) 25vw, 50vw' }: Props) {
  const { lang, m } = useLanguage()
  const { addToCart, toggleWishlist, isWishlisted, setCartOpen, notify } = useStore()
  const [quickOpen, setQuickOpen] = useState(false)
  const [added, setAdded] = useState(false)
  const href = `/product/${product.slug}`
  const wished = isWishlisted(product.id)
  const [primary, secondary] = product.images
  const unavailable = new Set(product.unavailableSizes ?? [])
  const loc = localizeProduct(product, lang)
  const badge = !product.inStock ? m.common.soldOut : loc.badge
  const primaryColorName = localizeColor(product.colors[0].id, product.colors[0].name, lang)

  const hasDiscount =
    product.inStock &&
    typeof product.compareAtPrice === 'number' &&
    product.compareAtPrice > product.price
  const savings = hasDiscount ? product.compareAtPrice! - product.price : 0
  const pct =
    hasDiscount && typeof product.discountPercent === 'number'
      ? product.discountPercent
      : hasDiscount
        ? Math.round((savings / product.compareAtPrice!) * 100)
        : 0

  const handleAdd = (size: Size) => {
    addToCart(product.id, product.colors[0].id, size)
    setAdded(true)
    notify(m.common.addedToBagNotify(loc.name, size))
    window.setTimeout(() => { setAdded(false); setQuickOpen(false); setCartOpen(true) }, 650)
  }

  return (
    <article className={cx(s.card, !product.inStock && s.soldOut)} aria-labelledby={`pc-${product.id}`}>
      <div className={s.media}>
        <Link to={href} className={s.mediaLink} tabIndex={-1} aria-hidden>
          <div className={cx(s.layer, s.primary)}>
            <Img image={primary} sizes={sizes} priority={priority} fill />
          </div>
          {secondary ? (
            <div className={cx(s.layer, s.secondary)}>
              <Img image={secondary} sizes={sizes} alt="" fill />
            </div>
          ) : null}
        </Link>

        {pct > 0 || badge ? (
          <div className={s.badges}>
            {pct > 0 ? <Badge tone="accent">−{formatNumber(pct, lang)}%</Badge> : null}
            {badge ? (
              <Badge tone={!product.inStock ? 'muted' : product.badge === 'Signature' ? 'brand' : 'default'}>
                {badge}
              </Badge>
            ) : null}
          </div>
        ) : null}

        <motion.button
          type="button"
          className={cx(s.wish, wished && s.wishOn)}
          aria-pressed={wished}
          aria-label={wished ? m.common.removeFromWishlist(loc.name) : m.common.saveToWishlist(loc.name)}
          onClick={() => { toggleWishlist(product.id); notify(wished ? m.common.removedFromWishlist : m.common.savedToWishlist) }}
          whileTap={{ scale: 0.82 }}
        >
          <motion.span key={String(wished)} initial={{ scale: wished ? 0.5 : 1 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 520, damping: 16 }}>
            <Heart aria-hidden />
          </motion.span>
        </motion.button>

        {product.inStock ? (
          <>
            <div className={cx(s.quick, quickOpen && s.quickOpen)} role="group" aria-label={`${m.common.quickAdd} ${loc.name}`}>
              <AnimatePresence mode="wait" initial={false}>
                {added ? (
                  <motion.div key="added" className={s.added} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                    <Check aria-hidden /> {m.common.addedToBag}
                  </motion.div>
                ) : (
                  <motion.div key="sizes" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <div className={cx(s.quickHead, 't-label')}><span>{m.common.quickAdd}</span><span>{primaryColorName}</span></div>
                    <div className={s.sizes}>
                      {product.sizes.map((size) => (
                        <button
                          key={size}
                          type="button"
                          className={s.size}
                          disabled={unavailable.has(size)}
                          onClick={() => handleAdd(size)}
                          aria-label={m.common.addSizeAria(size, unavailable.has(size))}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <button
              type="button"
              className={cx(s.plus, quickOpen && s.plusOpen)}
              aria-expanded={quickOpen}
              aria-label={quickOpen ? m.common.closeQuickAdd : `${m.common.quickAdd} ${loc.name}`}
              onClick={() => setQuickOpen((o) => !o)}
            >
              <Plus aria-hidden />
            </button>
          </>
        ) : null}
      </div>

      <div className={s.info}>
        <div className={s.meta}>
          <span className={s.category}>{loc.category} · {loc.fabric}</span>
          <span className={s.swatches} aria-label={m.common.availableIn(product.colors.map((c) => localizeColor(c.id, c.name, lang)).join(', '))} role="img">
            {product.colors.slice(0, 4).map((c) => (
              <span key={c.id} className={s.swatch} style={{ background: c.hex }} />
            ))}
            {product.colors.length > 4 ? <span className={s.more}>+{product.colors.length - 4}</span> : null}
          </span>
        </div>
        <h3 className={s.name} id={`pc-${product.id}`}>
          <Link to={href}>{loc.name}</Link>
        </h3>
        <div className={s.priceRow}>
          <Price price={product.price} compareAtPrice={product.compareAtPrice} />
          {savings > 0 ? <span className={s.save}>{m.offers.saveAmount(formatBDT(savings, lang))}</span> : null}
        </div>
        {product.offerEndsAt && product.inStock ? (
          <CountdownDisplay endsAt={product.offerEndsAt} prefix={m.offers.endsIn} compact className={s.countdown} />
        ) : null}
      </div>
    </article>
  )
}
