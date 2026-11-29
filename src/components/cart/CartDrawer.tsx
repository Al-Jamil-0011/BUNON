import { Link } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { useLanguage } from '../../context/LanguageContext'
import { cartSavings, useStore } from '../../context/StoreContext'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { getProductById, products, colors as palette } from '../../data/products'
import { localizeColor, localizeProduct } from '../../i18n/catalog'
import { BottomSheet } from '../common/BottomSheet'
import { BrandIcon } from '../brand/BrandIcon'
import { Drawer } from '../common/Drawer'
import { Img } from '../common/Img'
import { Price } from '../common/Price'
import { Button } from '../common/Button'
import { FreeDeliveryMeter } from '../common/PromoPrimitives'
import { QuantityStepper } from '../common/QuantityStepper'
import { CartCouponForm } from './CartCouponForm'
import { formatBDT } from '../../utils/format'
import s from './CartDrawer.module.css'

const colorName = (id: string, lang: 'en' | 'bn' = 'en') => {
  const c = Object.values(palette).find((x) => x.id === id)
  return localizeColor(id, c?.name ?? id, lang)
}

export function CartDrawer() {
  const { lang, m } = useLanguage()
  const {
    cart,
    cartOpen,
    setCartOpen,
    cartCount,
    subtotal,
    bundleDiscount,
    couponCode,
    couponDiscount,
    discountedSubtotal,
    addToCart,
    updateQuantity,
    removeFromCart,
    notify,
  } = useStore()
  const isMobile = useMediaQuery('(max-width: 767px)')
  const close = () => setCartOpen(false)

  const inBagIds = new Set(cart.map((c) => c.productId))
  const upsellItems = products
    .filter((p) => p.inStock && !inBagIds.has(p.id))
    .slice(0, 2)

  const markdownSavings = cartSavings(cart)
  const totalSaved = markdownSavings + bundleDiscount + couponDiscount

  const footer = cart.length ? (
    <>
      <FreeDeliveryMeter subtotal={subtotal} className={s.meter} />
      <CartCouponForm />
      <div className={s.row}><span>{m.cart.subtotal}</span><span>{formatBDT(subtotal, lang)}</span></div>
      {bundleDiscount > 0 ? (
        <div className={`${s.row} ${s.rowSave}`}><span>{m.offers.bundleDiscount}</span><span>−{formatBDT(bundleDiscount, lang)}</span></div>
      ) : null}
      {couponDiscount > 0 && couponCode ? (
        <div className={`${s.row} ${s.rowSave}`}><span>{m.offers.couponDiscount(couponCode)}</span><span>−{formatBDT(couponDiscount, lang)}</span></div>
      ) : null}
      <div className={s.total}><span>{lang === 'bn' ? 'আনুমানিক মোট' : 'Estimated subtotal'}</span><span>{formatBDT(discountedSubtotal, lang)}</span></div>
      {totalSaved > 0 ? <p className={s.savedTag}>{m.offers.youSavedHighlight(formatBDT(totalSaved, lang))}</p> : null}
      <p className={s.note}>{m.cart.calculatedAtCheckout}</p>
      <div className={s.btns}>
        <Button to="/checkout" block arrow onClick={close}>{m.cart.checkout}</Button>
        <Button to="/cart" variant="secondary" block onClick={close}>{m.cart.viewBag}</Button>
      </div>
    </>
  ) : null

  const content = cart.length === 0 ? (
    <div className={s.empty}>
      <BrandIcon variant="forest" height={56} animate decorative />
      <p className={s.emptyTitle}>{m.cart.bagEmptyTitle}</p>
      <p className={s.emptyText}>{m.cart.bagEmptyText}</p>
      <Button to="/shop" arrow onClick={close}>{m.cart.exploreCollection}</Button>
    </div>
  ) : (
    <>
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

      {upsellItems.length ? (
        <div className={s.upsell}>
          <p className={s.upsellHead}>{m.offers.completeLookTitle}</p>
          <div className={s.upsellGrid}>
            {upsellItems.map((p) => {
              const loc = localizeProduct(p, lang)
              const defaultSize = p.sizes.find((z) => !(p.unavailableSizes ?? []).includes(z)) ?? p.sizes[0]
              return (
                <div key={p.id} className={s.upsellCard}>
                  <Link to={`/product/${p.slug}`} className={s.upsellThumb} onClick={close}>
                    <Img image={p.images[0]} fill sizes="120px" />
                  </Link>
                  <Link to={`/product/${p.slug}`} className={s.upsellName} onClick={close}>{loc.name}</Link>
                  <div className={s.upsellFoot}>
                    <Price price={p.price} compareAtPrice={p.compareAtPrice} />
                    <button
                      type="button"
                      className={s.upsellAdd}
                      onClick={() => {
                        addToCart(p.id, p.colors[0].id, defaultSize)
                        notify(m.common.addedToBagNotify(loc.name, defaultSize))
                      }}
                    >
                      + {m.common.add}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ) : null}
    </>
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
