import { useState } from 'react'
import { Check } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { useStore } from '../../context/StoreContext'
import type { CouponEvaluation } from '../../hooks/usePromotions'
import { formatBDT } from '../../utils/format'
import s from './CartCouponForm.module.css'

/** Interactive promo code field syncing with StoreContext across Drawer, Cart & Checkout. */
export function CartCouponForm() {
  const { lang, m } = useLanguage()
  const { couponCode, couponEvaluation, applyCoupon, removeCoupon, notify } = useStore()
  const [input, setInput] = useState(couponCode)
  const [feedback, setFeedback] = useState<string | null>(null)

  const messageForError = (ev: CouponEvaluation): string | null => {
    if (ev.ok) return null
    switch (ev.reason) {
      case 'empty':
        return m.offers.errEmpty
      case 'expired':
        return m.offers.errExpired
      case 'minOrder':
        return m.offers.errMinOrder(formatBDT(ev.minOrder ?? 0, lang))
      case 'notEligible':
        return lang === 'bn' ? 'এই কোডটি আপনার ব্যাগের পণ্যে প্রযোজ্য নয়।' : 'This code does not apply to the pieces in your bag.'
      default:
        return m.offers.errInvalid
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const result = applyCoupon(input)
    if (result.ok) {
      setFeedback(null)
      notify(m.offers.appliedCode(result.code))
    } else {
      setFeedback(messageForError(result))
    }
  }

  const activeWarning = !feedback && couponCode && couponEvaluation && !couponEvaluation.ok
    ? messageForError(couponEvaluation)
    : null

  return (
    <div className={s.wrap}>
      <span className={s.label}>{m.offers.couponTitle}</span>
      {couponCode && couponEvaluation?.ok ? (
        <div className={s.applied}>
          <span className={s.appliedText}>
            <Check aria-hidden /> {m.offers.appliedCode(couponCode)}
          </span>
          <button
            type="button"
            className={s.remove}
            onClick={() => {
              removeCoupon()
              setInput('')
              setFeedback(null)
            }}
          >
            {m.offers.remove}
          </button>
        </div>
      ) : (
        <form className={s.row} onSubmit={handleSubmit} noValidate>
          <label htmlFor="bunon-coupon-input" className="sr-only">{m.offers.couponTitle}</label>
          <input
            id="bunon-coupon-input"
            type="text"
            className={s.input}
            placeholder={m.offers.couponPlaceholder}
            value={input}
            onChange={(e) => {
              setInput(e.target.value)
              if (feedback) setFeedback(null)
            }}
            aria-invalid={!!(feedback || activeWarning)}
          />
          <button type="submit" className={s.submit}>{m.offers.apply}</button>
        </form>
      )}
      {feedback || activeWarning ? (
        <p className={s.error} role="alert">{feedback ?? activeWarning}</p>
      ) : null}
    </div>
  )
}
