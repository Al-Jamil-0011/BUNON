import type { ReactNode } from 'react'
import type { CartLine } from '../../types'
import { getProductById } from '../../data/products'
import { cartSavings } from '../../context/StoreContext'
import { Img } from '../common/Img'
import { formatBDT } from '../../utils/format'
import { colorName } from './CartLineItem'
import s from './OrderSummary.module.css'

type Props = { lines: CartLine[]; subtotal: number; delivery: number | null; showItems?: boolean; children?: ReactNode; deliveryLabel?: string }

export function OrderSummary({ lines, subtotal, delivery, showItems, children, deliveryLabel = 'Estimated delivery' }: Props) {
  const savings = cartSavings(lines)
  const total = subtotal + (delivery ?? 0)
  return (
    <aside className={s.box} aria-label="Order summary">
      <h2 className={s.title}>Order summary</h2>
      {showItems ? (
        <ul className={s.items}>
          {lines.map((l) => {
            const p = getProductById(l.productId)!
            return (
              <li key={l.key} className={s.item}>
                <span className={s.itemThumb}><Img image={p.images[0]} fill sizes="56px" /><span className={s.qty}>{l.quantity}</span></span>
                <span><span style={{ display: 'block', fontWeight: 500 }}>{p.name}</span><span className={s.itemMeta}>{colorName(l.color)} · {l.size}</span></span>
                <span>{formatBDT(p.price * l.quantity)}</span>
              </li>
            )
          })}
        </ul>
      ) : null}
      <div className={s.row}><span>Subtotal</span><span>{formatBDT(subtotal)}</span></div>
      {savings > 0 ? <div className={`${s.row} ${s.save}`}><span>You save (included)</span><span>−{formatBDT(savings)}</span></div> : null}
      <div className={s.row}><span>{deliveryLabel}</span><span>{delivery === null ? 'Calculated at checkout' : delivery === 0 ? 'Complimentary' : formatBDT(delivery)}</span></div>
      <div className={s.total}><span>Total</span><span>{formatBDT(total)}</span></div>
      <p className={s.note}>Demo storefront — no payment is taken.</p>
      {children}
    </aside>
  )
}
