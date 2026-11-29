import { AnimatePresence, motion } from 'motion/react'
import { useStore } from '../context/StoreContext'
import { getProductById } from '../data/products'
import { PageHeader } from '../components/common/PageHeader'
import { ProductCard } from '../components/product/ProductCard'
import { Button } from '../components/common/Button'
import { WovenMark } from '../components/brand/Wordmark'
import { usePageTitle } from '../hooks/usePageTitle'
import s from './WishlistPage.module.css'

export default function WishlistPage() {
  const { wishlist, toggleWishlist, addToCart, setCartOpen, notify } = useStore()
  usePageTitle('Wishlist')
  const items = wishlist.map(getProductById).filter((p): p is NonNullable<typeof p> => !!p)

  return (
    <>
      <PageHeader crumbs={[{ label: 'Wishlist' }]} title={<>Your <em>wishlist</em></>} intro={items.length ? `${items.length} saved ${items.length === 1 ? 'piece' : 'pieces'} — saved in this browser.` : undefined} />
      <div className="container" style={{ paddingBottom: 'var(--section-y)' }}>
        {items.length === 0 ? (
          <div className={s.empty}>
            <WovenMark animate />
            <h2 className="t-display-s">Nothing saved yet</h2>
            <p>Tap the heart on any piece to keep it here for later.</p>
            <Button to="/shop" arrow>Discover the collection</Button>
          </div>
        ) : (
          <motion.ul className={s.grid} layout>
            <AnimatePresence mode="popLayout">
              {items.map((p) => {
                const firstSize = p.sizes.find((z) => !(p.unavailableSizes ?? []).includes(z))
                return (
                  <motion.li key={p.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.96 }} className={s.item}>
                    <ProductCard product={p} sizes="(min-width: 1024px) 25vw, 50vw" />
                    <div className={s.actions}>
                      <Button size="sm" variant="dark" disabled={!p.inStock || !firstSize} onClick={() => { addToCart(p.id, p.colors[0].id, firstSize!); notify(`${p.name} — ${firstSize} added to your bag`); setCartOpen(true) }}>
                        {p.inStock ? `Add to bag · ${firstSize}` : 'Sold out'}
                      </Button>
                      <button type="button" className={s.remove} onClick={() => toggleWishlist(p.id)}>Remove</button>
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
