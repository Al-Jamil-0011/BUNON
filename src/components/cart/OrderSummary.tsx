import type { ReactNode } from 'react'
import type { CartLine } from '../../types'
import { getProductById } from '../../data/products'
import { useLanguage } from '../../context/LanguageContext'
import { cartSavings } from '../../context/StoreContext'
import { localizeProduct } from '../../i18n/catalog'
import { Img } from '../common/Img'
import { formatBDT, formatNumber } from '../../utils/format'
import { colorName } from './CartLineItem'
import s from './OrderSummary.module.css'

type Props = { lines: CartLine[]; subtotal: number; delivery: number | null; showItems?: boolean; children?: ReactNode; deliveryLabel?: string }

export function OrderSummary({ lines, subtotal, delivery, showItems, children, deliveryLabel }: Props) {
  const { lang, m } = useLanguage()
  const savings = cartSavings(lines)
  const total = subtotal + (delivery ?? 0)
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
      <div className={s.row}><span>{m.cart.subtotal}</span><span>{formatBDT(subtotal, lang)}</span></div>
      {savings > 0 ? <div className={`${s.row} ${s.save}`}><span>{m.cart.youSave}</span><span>−{formatBDT(savings, lang)}</span></div> : null}
      <div className={s.row}><span>{deliveryLabel ?? m.cart.estDelivery}</span><span>{delivery === null ? m.cart.computedCheckout : delivery === 0 ? m.cart.complimentary : formatBDT(delivery, lang)}</span></div>
      <div className={s.total}><span>{lang === 'bn' ? 'সর্বমোট' : 'Total'}</span><span>{formatBDT(total, lang)}</span></div>
      <p className={s.note}>{m.cart.demoSummaryNote}</p>
      {children}
    </aside>
  )
}
