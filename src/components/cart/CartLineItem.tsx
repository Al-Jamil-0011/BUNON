import { Link } from 'react-router'
import { motion } from 'motion/react'
import type { CartLine } from '../../types'
import { getProductById, colors } from '../../data/products'
import { useStore } from '../../context/StoreContext'
import { Img } from '../common/Img'
import { Price } from '../common/Price'
import { QuantityStepper } from '../common/QuantityStepper'
import { formatBDT } from '../../utils/format'
import s from './CartLineItem.module.css'

export const colorName = (id: string) => Object.values(colors).find((c) => c.id === id)?.name ?? id

export function CartLineItem({ line }: { line: CartLine }) {
  const { updateQuantity, removeFromCart, toggleWishlist, isWishlisted, notify } = useStore()
  const p = getProductById(line.productId)
  if (!p) return null
  return (
    <motion.li className={s.line} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0, paddingTop: 0, paddingBottom: 0 }}>
      <Link to={`/product/${p.slug}`} className={s.thumb}><Img image={p.images[0]} fill sizes="120px" /></Link>
      <div className={s.info}>
        <Link to={`/product/${p.slug}`} className={s.name}>{p.name}</Link>
        <span className={s.meta}>{colorName(line.color)} · Size {line.size} · {p.fabric}</span>
        <span className={s.meta}>Unit price <Price price={p.price} compareAtPrice={p.compareAtPrice} /></span>
        <div className={s.actions}>
          <QuantityStepper value={line.quantity} onChange={(n) => updateQuantity(line.key, n)} label={`Quantity for ${p.name}`} />
          <button type="button" className={s.remove} onClick={() => removeFromCart(line.key)}>Remove</button>
          {!isWishlisted(p.id) ? <button type="button" className={s.remove} onClick={() => { toggleWishlist(p.id); removeFromCart(line.key); notify('Moved to wishlist') }}>Move to wishlist</button> : null}
        </div>
      </div>
      <span className={s.total}>{formatBDT(p.price * line.quantity)}</span>
    </motion.li>
  )
}
