import { Link } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { useLanguage } from '../../context/LanguageContext'
import { useStore, DELIVERY } from '../../context/StoreContext'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { getProductById, colors as palette } from '../../data/products'
import { localizeColor, localizeProduct } from '../../i18n/catalog'
import { BottomSheet } from '../common/BottomSheet'
import { Drawer } from '../common/Drawer'
import { Img } from '../common/Img'
import { Price } from '../common/Price'
import { Button } from '../common/Button'
import { QuantityStepper } from '../common/QuantityStepper'
import { formatBDT } from '../../utils/format'
import s from './CartDrawer.module.css'

const colorName = (id: string, lang: 'en' | 'bn' = 'en') => {
  const c = Object.values(palette).find((x) => x.id === id)
  return localizeColor(id, c?.name ?? id, lang)
}

export function CartDrawer() {
  const { lang, m } = useLanguage()
  const { cart, cartOpen, setCartOpen, cartCount, subtotal, updateQuantity, removeFromCart } = useStore()
  const isMobile = useMediaQuery('(max-width: 767px)')
  const close = () => setCartOpen(false)
  const remaining = Math.max(0, DELIVERY.freeThreshold - subtotal)

  const footer = cart.length ? (
    <>
      <p className={s.note}>
        {remaining > 0 ? <>{m.cart.freeDeliveryRemain(formatBDT(remaining, lang))} <span className="sr-only">{m.cart.demoRuleSr}</span></> : m.cart.freeDeliveryQualified}
      </p>
      <div className={s.progress} aria-hidden>
        <motion.div className={s.progressBar} initial={false} animate={{ scaleX: Math.min(1, subtotal / DELIVERY.freeThreshold) }} transition={{ duration: 0.6 }} />
      </div>
      <div className={s.total}><span>{m.cart.subtotal}</span><span>{formatBDT(subtotal, lang)}</span></div>
      <p className={s.note}>{m.cart.calculatedAtCheckout}</p>
      <div className={s.btns}>
        <Button to="/checkout" block arrow onClick={close}>{m.cart.checkout}</Button>
        <Button to="/cart" variant="secondary" block onClick={close}>{m.cart.viewBag}</Button>
      </div>
    </>
  ) : null

  const content = cart.length === 0 ? (
    <div className={s.empty}>
      <p className={s.emptyTitle}>{m.cart.bagEmptyTitle}</p>
      <p className={s.emptyText}>{m.cart.bagEmptyText}</p>
      <Button to="/shop" arrow onClick={close}>{m.cart.exploreCollection}</Button>
    </div>
  ) : (
    <ul className={s.lines}>
      <AnimatePresence initial={false}>
        {cart.map((line) => {
          const p = getProductById(line.productId)!
          const loc = localizeProduct(p, lang)
          return (
            <motion.li key={line.key} className={s.line} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0, paddingTop: 0, paddingBottom: 0 }}>
              <Link to={`/product/${p.slug}`} onClick={close}><Img image={p.images[0]} ratio="3 / 4" className={s.thumb} sizes="88px" /></Link>
              <div className={s.lineInfo}>
                <div className={s.lineTop}>
                  <Link to={`/product/${p.slug}`} className={s.name} onClick={close}>{loc.name}</Link>
                </div>
                <span className={s.variant}>{colorName(line.color, lang)} · {m.common.sizePrefix} {line.size}</span>
                <Price price={p.price} compareAtPrice={p.compareAtPrice} />
                <div className={s.lineBottom}>
                  <QuantityStepper size="sm" value={line.quantity} onChange={(n) => updateQuantity(line.key, n)} label={m.cart.qtyFor(loc.name)} />
                  <button type="button" className={s.remove} onClick={() => removeFromCart(line.key)}>{m.common.remove}</button>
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
        label={m.header.bag}
        title={m.cart.bagTitle(cartCount)}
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
      label={m.header.bag}
      title={m.cart.bagTitle(cartCount)}
      footer={footer}
    >
      {content}
    </Drawer>
  )
}
