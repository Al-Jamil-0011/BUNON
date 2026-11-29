import { cx, discountPercent, formatBDT } from '../../utils/format'
import s from './Price.module.css'

type Props = { price: number; compareAtPrice?: number; size?: 'md' | 'lg'; showPercent?: boolean; className?: string }

/** BDT price. The original price is only rendered when a genuine markdown exists (compareAt > price). */
export function Price({ price, compareAtPrice, size = 'md', showPercent = false, className }: Props) {
  const pct = discountPercent(price, compareAtPrice)
  return (
    <span className={cx(s.price, s[size], pct ? s.sale : null, className)}>
      {pct ? <span className="sr-only">Sale price</span> : <span className="sr-only">Price</span>}
      <span className={s.current}>{formatBDT(price)}</span>
      {pct ? (
        <>
          <span className="sr-only">Original price</span>
          <s className={s.compare}>{formatBDT(compareAtPrice!)}</s>
          {showPercent ? <span className={s.off}>{pct}% off</span> : null}
        </>
      ) : null}
    </span>
  )
}
