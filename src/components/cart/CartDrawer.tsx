import { Link } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { useStore, DELIVERY } from '../../context/StoreContext'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { getProductById, colors as palette } from '../../data/products'
import { BottomSheet } from '../common/BottomSheet'
import { Drawer } from '../common/Drawer'
import { Img } from '../common/Img'
import { Price } from '../common/Price'
import { Button } from '../common/Button'
import { QuantityStepper } from '../common/QuantityStepper'
import { formatBDT } from '../../utils/format'
import s from './CartDrawer.module.css'

const colorName = (id: string) => Object.values(palette).find((c) => c.id === id)?.name ?? id

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, cartCount, subtotal, updateQuantity, removeFromCart } = useStore()
  const isMobile = useMediaQuery('(max-width: 767px)')
  const close = () => setCartOpen(false)
  const remaining = Math.max(0, DELIVERY.freeThreshold - subtotal)

  const footer = cart.length ? (
    <>
      <p className={s.note}>
        {remaining > 0 ? <>Add {formatBDT(remaining)} more for complimentary delivery <span className="sr-only">(demo rule)</span></> : 'You qualify for complimentary delivery (demo rule).'}
      </p>
      <div className={s.progress} aria-hidden>
        <motion.div className={s.progressBar} initial={false} animate={{ scaleX: Math.min(1, subtotal / DELIVERY.freeThreshold) }} transition={{ duration: 0.6 }} />
      </div>
      <div className={s.total}><span>Subtotal</span><span>{formatBDT(subtotal)}</span></div>
      <p className={s.note}>Delivery is calculated at checkout.</p>
      <div className={s.btns}>
        <Button to="/checkout" block arrow onClick={close}>Checkout</Button>
        <Button to="/cart" variant="secondary" block onClick={close}>View bag</Button>
      </div>
    </>
  ) : null

  const content = cart.length === 0 ? (
    <div className={s.empty}>
      <p className={s.emptyTitle}>Your bag is empty</p>
      <p className={s.emptyText}>Discover pieces woven with intention — beginning with our Panjabi.</p>
      <Button to="/shop" arrow onClick={close}>Explore the collection</Button>
    </div>
  ) : (
    <ul className={s.lines}>
      <AnimatePresence initial={false}>
        {cart.map((line) => {
          const p = getProductById(line.productId)!
          return (
            <motion.li key={line.key} className={s.line} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0, paddingTop: 0, paddingBottom: 0 }}>
              <Link to={`/product/${p.slug}`} onClick={close}><Img image={p.images[0]} ratio="3 / 4" className={s.thumb} sizes="88px" /></Link>
              <div className={s.lineInfo}>
                <div className={s.lineTop}>
                  <Link to={`/product/${p.slug}`} className={s.name} onClick={close}>{p.name}</Link>
                </div>
                <span className={s.variant}>{colorName(line.color)} · Size {line.size}</span>
                <Price price={p.price} compareAtPrice={p.compareAtPrice} />
                <div className={s.lineBottom}>
                  <QuantityStepper size="sm" value={line.quantity} onChange={(n) => updateQuantity(line.key, n)} label={`Quantity for ${p.name}`} />
                  <button type="button" className={s.remove} onClick={() => removeFromCart(line.key)}>Remove</button>
                </div>
              </div>
            </motion.li>
          )
        })}
      </AnimatePresence>
    </ul>
  )

  if (isMobile) {
    return (
      <BottomSheet
        open={cartOpen}
        onClose={close}
        label="Shopping bag"
        title={`Your bag (${cartCount})`}
        footer={footer}
      >
        {content}
      </BottomSheet>
    )
  }

  return (
    <Drawer
      open={cartOpen}
      onClose={close}
      label="Shopping bag"
      title={`Your bag (${cartCount})`}
      footer={footer}
    >
      {content}
    </Drawer>
  )
}
