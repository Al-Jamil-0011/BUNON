import { useLanguage } from '../../context/LanguageContext'
import { cx, discountPercent, formatBDT, formatNumber } from '../../utils/format'
import s from './Price.module.css'

type Props = { price: number; compareAtPrice?: number; size?: 'md' | 'lg'; showPercent?: boolean; className?: string }

/** BDT price. The original price is only rendered when a genuine markdown exists (compareAt > price). */
export function Price({ price, compareAtPrice, size = 'md', showPercent = false, className }: Props) {
  const { lang, m } = useLanguage()
  const pct = discountPercent(price, compareAtPrice)
  return (
    <span className={cx(s.price, s[size], pct ? s.sale : null, className)}>
      {pct ? <span className="sr-only">{m.common.salePrice}</span> : <span className="sr-only">{m.common.price}</span>}
      <span className={s.current}>{formatBDT(price, lang)}</span>
      {pct ? (
        <>
          <span className="sr-only">{m.common.originalPrice}</span>
          <s className={s.compare}>{formatBDT(compareAtPrice!, lang)}</s>
          {showPercent ? <span className={s.off}>{lang === 'bn' ? `${formatNumber(pct, lang)}% ছাড়` : m.common.percentOff(pct)}</span> : null}
        </>
      ) : null}
    </span>
  )
}
