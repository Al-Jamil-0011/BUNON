import { Link } from 'react-router'
import { motion } from 'motion/react'
import type { CartLine } from '../../types'
import { getProductById, colors } from '../../data/products'
import { useLanguage } from '../../context/LanguageContext'
import { useStore } from '../../context/StoreContext'
import { localizeColor, localizeProduct } from '../../i18n/catalog'
import { Img } from '../common/Img'
import { Price } from '../common/Price'
import { QuantityStepper } from '../common/QuantityStepper'
import { formatBDT } from '../../utils/format'
import s from './CartLineItem.module.css'

export const colorName = (id: string, lang: 'en' | 'bn' = 'en') => {
  const c = Object.values(colors).find((x) => x.id === id)
  return localizeColor(id, c?.name ?? id, lang)
}

export function CartLineItem({ line }: { line: CartLine }) {
  const { lang, m } = useLanguage()
  const { updateQuantity, removeFromCart, toggleWishlist, isWishlisted, notify } = useStore()
  const p = getProductById(line.productId)
  if (!p) return null
  const loc = localizeProduct(p, lang)
  return (
    <motion.li className={s.line} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0, paddingTop: 0, paddingBottom: 0 }}>
      <Link to={`/product/${p.slug}`} className={s.thumb}><Img image={p.images[0]} fill sizes="120px" /></Link>
      <div className={s.info}>
        <Link to={`/product/${p.slug}`} className={s.name}>{loc.name}</Link>
        <span className={s.meta}>{colorName(line.color, lang)} · {m.common.sizePrefix} {line.size} · {loc.fabric}</span>
        <span className={s.meta}>{m.cart.unitPrice} <Price price={p.price} compareAtPrice={p.compareAtPrice} /></span>
        <div className={s.actions}>
          <QuantityStepper value={line.quantity} onChange={(n) => updateQuantity(line.key, n)} label={m.cart.qtyFor(loc.name)} />
          <button type="button" className={s.remove} onClick={() => removeFromCart(line.key)}>{m.common.remove}</button>
          {!isWishlisted(p.id) ? <button type="button" className={s.remove} onClick={() => { toggleWishlist(p.id); removeFromCart(line.key); notify(m.common.movedToWishlist) }}>{m.cart.moveToWishlist}</button> : null}
        </div>
      </div>
      <span className={s.total}>{formatBDT(p.price * line.quantity, lang)}</span>
    </motion.li>
  )
}
