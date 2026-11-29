import type { ReactNode } from 'react'
import type { CartLine } from '../../types'
import { getProductById } from '../../data/products'
import { useLanguage } from '../../context/LanguageContext'
import { cartSavings, useStore } from '../../context/StoreContext'
import { localizeProduct } from '../../i18n/catalog'
import { Img } from '../common/Img'
import { formatBDT, formatNumber } from '../../utils/format'
import { CartCouponForm } from './CartCouponForm'
import { colorName } from './CartLineItem'
import s from './OrderSummary.module.css'

type Props = {
  lines: CartLine[]
  subtotal: number
  delivery: number | null
  showItems?: boolean
  showCoupon?: boolean
  children?: ReactNode
  deliveryLabel?: string
}

export function OrderSummary({
  lines,
  subtotal,
  delivery,
  showItems,
  showCoupon = true,
  children,
  deliveryLabel,
}: Props) {
  const { lang, m } = useLanguage()
  const { bundleDiscount, couponCode, couponDiscount } = useStore()
  const markdownSavings = cartSavings(lines)
  const originalSubtotal = subtotal + markdownSavings
  const discountedSubtotal = Math.max(0, subtotal - bundleDiscount - couponDiscount)
  const totalSaved = markdownSavings + bundleDiscount + couponDiscount
  const total = discountedSubtotal + (delivery ?? 0)

  return (
    <aside className={s.box} aria-label={m.cart.orderSummary}>
      <h2 className={s.title}>{m.cart.orderSummary}</h2>
      {showItems ? (
        <ul className={s.items}>
          {lines.map((l) => {
            const p = getProductById(l.productId)!
            const loc = localizeProduct(p, lang)
            return (
              <li key={l.key} className={s.item}>
                <span className={s.itemThumb}><Img image={p.images[0]} fill sizes="56px" /><span className={s.qty}>{formatNumber(l.quantity, lang)}</span></span>
                <span><span style={{ display: 'block', fontWeight: 500 }}>{loc.name}</span><span className={s.itemMeta}>{colorName(l.color, lang)} · {l.size}</span></span>
                <span>{formatBDT(p.price * l.quantity, lang)}</span>
              </li>
            )
          })}
        </ul>
      ) : null}

      {showCoupon ? <CartCouponForm /> : null}

      <div className={s.row}><span>{m.cart.subtotal}</span><span>{formatBDT(originalSubtotal, lang)}</span></div>
      {markdownSavings > 0 ? (
        <div className={`${s.row} ${s.save}`}><span>{m.offers.productMarkdowns}</span><span>−{formatBDT(markdownSavings, lang)}</span></div>
      ) : null}
      {bundleDiscount > 0 ? (
        <div className={`${s.row} ${s.save}`}><span>{m.offers.bundleDiscount}</span><span>−{formatBDT(bundleDiscount, lang)}</span></div>
      ) : null}
      {couponDiscount > 0 && couponCode ? (
        <div className={`${s.row} ${s.save}`}><span>{m.offers.couponDiscount(couponCode)}</span><span>−{formatBDT(couponDiscount, lang)}</span></div>
      ) : null}
      <div className={s.row}>
        <span>{deliveryLabel ?? m.cart.estDelivery}</span>
        <span>{delivery === null ? m.cart.computedCheckout : delivery === 0 ? m.cart.complimentary : formatBDT(delivery, lang)}</span>
      </div>
      <div className={s.total}><span>{lang === 'bn' ? 'সর্বমোট' : 'Total'}</span><span>{formatBDT(total, lang)}</span></div>

      {totalSaved > 0 ? (
        <p className={s.savedBanner}>{m.offers.youSavedHighlight(formatBDT(totalSaved, lang))}</p>
      ) : null}

      <p className={s.note}>{m.cart.demoSummaryNote}</p>
      {children}
    </aside>
  )
}
