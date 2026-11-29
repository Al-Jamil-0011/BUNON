import { AnimatePresence, motion } from 'motion/react'
import { useLanguage } from '../context/LanguageContext'
import { useStore } from '../context/StoreContext'
import { getProductById } from '../data/products'
import { localizeProduct } from '../i18n/catalog'
import { PageHeader } from '../components/common/PageHeader'
import { ProductCard } from '../components/product/ProductCard'
import { Button } from '../components/common/Button'
import { BrandIcon } from '../components/brand/BrandIcon'
import { usePageTitle } from '../hooks/usePageTitle'
import s from './WishlistPage.module.css'

export default function WishlistPage() {
  const { lang, m } = useLanguage()
  const { wishlist, toggleWishlist, addToCart, setCartOpen, notify } = useStore()
  usePageTitle(m.wishlist.title)
  const items = wishlist.map(getProductById).filter((p): p is NonNullable<typeof p> => !!p)

  return (
    <>
      <PageHeader crumbs={[{ label: m.wishlist.title }]} title={<>{m.wishlist.headerPrefix}<em>{m.wishlist.headerEm}</em></>} intro={items.length ? m.wishlist.intro(items.length) : undefined} />
      <div className="container" style={{ paddingBottom: 'var(--section-y)' }}>
        {items.length === 0 ? (
          <div className={s.empty}>
            <BrandIcon variant="forest" height={60} animate decorative />
            <h2 className="t-display-s">{m.wishlist.emptyTitle}</h2>
            <p>{m.wishlist.emptyBody}</p>
            <Button to="/shop" arrow>{m.wishlist.emptyCta}</Button>
          </div>
        ) : (
          <motion.ul className={s.grid} layout>
            <AnimatePresence mode="popLayout">
              {items.map((p) => {
                const loc = localizeProduct(p, lang)
                const firstSize = p.sizes.find((z) => !(p.unavailableSizes ?? []).includes(z))
                return (
                  <motion.li key={p.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.96 }} className={s.item}>
                    <ProductCard product={p} sizes="(min-width: 1024px) 25vw, 50vw" />
                    <div className={s.actions}>
                      <Button size="sm" variant="dark" disabled={!p.inStock || !firstSize} onClick={() => { addToCart(p.id, p.colors[0].id, firstSize!); notify(m.common.addedToBagNotify(loc.name, firstSize!)); setCartOpen(true) }}>
                        {p.inStock && firstSize ? m.wishlist.addToBagSize(firstSize) : m.common.soldOut}
                      </Button>
                      <button type="button" className={s.remove} onClick={() => toggleWishlist(p.id)}>{m.common.remove}</button>
                    </div>
                  </motion.li>
                )
              })}
            </AnimatePresence>
          </motion.ul>
        )}
      </div>
    </>
  )
}
