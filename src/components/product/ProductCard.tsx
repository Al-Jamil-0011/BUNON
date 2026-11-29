import { useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Heart, Plus } from 'lucide-react'
import type { Product, Size } from '../../types'
import { useStore } from '../../context/StoreContext'
import { Img } from '../common/Img'
import { Price } from '../common/Price'
import { Badge } from '../common/Badge'
import { cx } from '../../utils/format'
import s from './ProductCard.module.css'

type Props = { product: Product; priority?: boolean; sizes?: string }

export function ProductCard({ product, priority = false, sizes = '(min-width: 1024px) 25vw, 50vw' }: Props) {
  const { addToCart, toggleWishlist, isWishlisted, setCartOpen, notify } = useStore()
  const [quickOpen, setQuickOpen] = useState(false)
  const [added, setAdded] = useState(false)
  const href = `/product/${product.slug}`
  const wished = isWishlisted(product.id)
  const [primary, secondary] = product.images
  const unavailable = new Set(product.unavailableSizes ?? [])
  const badge = !product.inStock ? 'Sold out' : product.badge

  const handleAdd = (size: Size) => {
    addToCart(product.id, product.colors[0].id, size)
    setAdded(true)
    notify(`${product.name} — ${size} added to your bag`)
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

        {badge ? <Badge className={s.badge} tone={!product.inStock ? 'muted' : product.badge === 'Signature' ? 'brand' : 'default'}>{badge}</Badge> : null}

        <motion.button
          type="button"
          className={cx(s.wish, wished && s.wishOn)}
          aria-pressed={wished}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          onClick={() => { toggleWishlist(product.id); notify(wished ? 'Removed from wishlist' : 'Saved to wishlist') }}
          whileTap={{ scale: 0.82 }}
        >
          <motion.span key={String(wished)} initial={{ scale: wished ? 0.5 : 1 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 520, damping: 16 }}>
            <Heart aria-hidden />
          </motion.span>
        </motion.button>

        {product.inStock ? (
          <>
            <div className={cx(s.quick, quickOpen && s.quickOpen)} role="group" aria-label={`Quick add ${product.name}`}>
              <AnimatePresence mode="wait" initial={false}>
                {added ? (
                  <motion.div key="added" className={s.added} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                    <Check aria-hidden /> Added to bag
                  </motion.div>
                ) : (
                  <motion.div key="sizes" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <div className={cx(s.quickHead, 't-label')}><span>Quick add</span><span>{product.colors[0].name}</span></div>
                    <div className={s.sizes}>
                      {product.sizes.map((size) => (
                        <button
                          key={size}
                          type="button"
                          className={s.size}
                          disabled={unavailable.has(size)}
                          onClick={() => handleAdd(size)}
                          aria-label={`Add size ${size}${unavailable.has(size) ? ' (unavailable)' : ''}`}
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
              aria-label={quickOpen ? 'Close quick add' : `Quick add ${product.name}`}
              onClick={() => setQuickOpen((o) => !o)}
            >
              <Plus aria-hidden />
            </button>
          </>
        ) : null}
      </div>

      <div className={s.info}>
        <div className={s.meta}>
          <span className={s.category}>{product.category} · {product.fabric}</span>
          <span className={s.swatches} aria-label={`Available in ${product.colors.map((c) => c.name).join(', ')}`} role="img">
            {product.colors.slice(0, 4).map((c) => (
              <span key={c.id} className={s.swatch} style={{ background: c.hex }} />
            ))}
            {product.colors.length > 4 ? <span className={s.more}>+{product.colors.length - 4}</span> : null}
          </span>
        </div>
        <h3 className={s.name} id={`pc-${product.id}`}>
          <Link to={href}>{product.name}</Link>
        </h3>
        <Price price={product.price} compareAtPrice={product.compareAtPrice} />
      </div>
    </article>
  )
}
