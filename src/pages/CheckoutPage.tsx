import { useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useStore, deliveryCharge, DELIVERY } from '../context/StoreContext'
import { useLanguage } from '../context/LanguageContext'
import { districts, BD_PHONE } from '../data/bangladesh'
import { getProductById } from '../data/products'
import { supabase } from '../lib/supabase'
import { paymentMethods } from '../data/payments'
import { localizeDistrict } from '../i18n/catalog'
import type { Messages } from '../i18n/messages'
import { PageHeader } from '../components/common/PageHeader'
import { OrderSummary } from '../components/cart/OrderSummary'
import { Button } from '../components/common/Button'
import { TextField, TextArea, SelectField } from '../components/forms/Field'
import { BrandIcon } from '../components/brand/BrandIcon'
import { usePageTitle } from '../hooks/usePageTitle'
import { ease } from '../theme/motion'
import { cx, formatBDT, formatNumber } from '../utils/format'
import s from './CheckoutPage.module.css'

type Form = { name: string; phone: string; email: string; district: string; area: string; address: string; notes: string; delivery: 'standard' | 'express'; payment: 'cod' }
type Errors = Partial<Record<keyof Form, string>>
const initial: Form = { name: '', phone: '', email: '', district: '', area: '', address: '', notes: '', delivery: 'standard', payment: 'cod' }

function validate(f: Form, m: Messages): Errors {
  const e: Errors = {}
  if (f.name.trim().length < 2) e.name = m.checkout.errName
  if (!BD_PHONE.test(f.phone.replace(/[\s-]/g, ''))) e.phone = m.checkout.errPhone
  if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email)) e.email = m.checkout.errEmail
  if (!f.district) e.district = m.checkout.errDistrict
  if (f.area.trim().length < 2) e.area = m.checkout.errArea
  if (f.address.trim().length < 8) e.address = m.checkout.errAddress
  return e
}

export default function CheckoutPage() {
  const { lang, m } = useLanguage()
  const { cart, subtotal, clearCart, couponCode } = useStore()
  const [form, setForm] = useState<Form>(initial)
  const [errors, setErrors] = useState<Errors>({})
  const [stage, setStage] = useState<'form' | 'review' | 'done'>('form')
  const [placing, setPlacing] = useState(false)
  const [reference, setReference] = useState('')
  const [placeError, setPlaceError] = useState('')
  const topRef = useRef<HTMLDivElement>(null)
  usePageTitle(m.checkout.pageTitle)

  const delivery = useMemo(() => (form.district ? deliveryCharge(subtotal, form.district, form.delivery) : null), [subtotal, form.district, form.delivery])
  const set = <K extends keyof Form>(k: K, v: Form[K]) => { setForm((f) => ({ ...f, [k]: v })); if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined })) }
  const scrollTop = () => topRef.current?.scrollIntoView({ behavior: 'smooth' })

  const toReview = (e: React.FormEvent) => {
    e.preventDefault()
    const v = validate(form, m)
    setErrors(v)
    if (Object.keys(v).length) { window.setTimeout(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(), 50); return }
    setStage('review'); scrollTop()
  }
  const confirm = async () => {
    setPlacing(true)
    setPlaceError('')
    if (!supabase) {
      // No Supabase keys yet (.env) → demo behaviour, nothing is saved.
      window.setTimeout(() => {
        setReference(`DEMO-${Date.now().toString().slice(-6)}`)
        clearCart(); setPlacing(false); setStage('done'); scrollTop()
      }, 900)
      return
    }
    const phone = form.phone.replace(/[\s-]/g, '').replace(/^\+?88/, '')
    const payload = {
      name: form.name.trim(), phone, email: form.email.trim(), district: form.district, area: form.area.trim(),
      address: form.address.trim(), notes: form.notes.trim(), method: form.delivery, payment: 'cod', promo: couponCode || '',
      items: cart.map((l) => {
        const p = getProductById(l.productId)
        return { pid: l.productId, size: l.size, color: p?.colors.find((c) => c.id === l.color)?.name ?? l.color, qty: l.quantity }
      }),
    }
    const { data, error } = await supabase.rpc<{ id: string; total: number }>('place_order', { payload })
    setPlacing(false)
    if (error || !data?.id) {
      const msg = String(error?.message || '')
      const bn = lang === 'bn'
      setPlaceError(
        msg.includes('out_of_stock') ? (bn ? 'দুঃখিত, ব্যাগের একটি পোশাকের এই সাইজ এইমাত্র শেষ হয়ে গেছে। ব্যাগ আপডেট করে আবার চেষ্টা করুন।' : 'Sorry — one of the sizes in your bag just sold out. Please update your bag and try again.')
        : msg.includes('product_unavailable') ? (bn ? 'ব্যাগের একটি পোশাক এখন আর পাওয়া যাচ্ছে না। ব্যাগ থেকে সরিয়ে আবার চেষ্টা করুন।' : 'A piece in your bag is no longer available. Please remove it and try again.')
        : msg.includes('invalid_customer') ? m.checkout.errPhone
        : (bn ? 'অর্ডারটি পাঠানো যায়নি — ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন, অথবা আমাদের ফোন করুন।' : 'We could not place your order — please check your connection and try again, or call us.'),
      )
      return
    }
    setReference(String(data.id))
    clearCart(); setStage('done'); scrollTop()
  }

  if (stage === 'done') {
    return (
      <div ref={topRef} className={`container ${s.done}`}>
        <BrandIcon variant="forest" height={60} animate decorative />
        <p className="t-label t-subtle">{m.checkout.doneKicker}</p>
        <h1 className="t-display-m">{m.checkout.doneTitle(form.name.split(' ')[0])}</h1>
        <p>{m.checkout.doneBodyBeforeRef} <span className={s.ref}>{reference}</span>.</p>
        <Button to="/shop" arrow>{m.checkout.doneCta}</Button>
      </div>
    )
  }

  if (!cart.length) {
    return (
      <div className={`container ${s.done}`}>
        <BrandIcon variant="forest" height={58} animate decorative />
        <h1 className="t-display-m">{m.checkout.emptyTitle}</h1>
        <p>{m.checkout.emptyBody}</p>
        <Button to="/shop" arrow>{m.cart.exploreCollection}</Button>
      </div>
    )
  }

  const errorCount = Object.values(errors).filter(Boolean).length

  return (
    <div ref={topRef}>
      <PageHeader crumbs={[{ label: m.cart.bagPageCrumb, href: '/cart' }, { label: m.checkout.pageTitle }]} title={stage === 'form' ? m.checkout.pageTitle : <>{m.checkout.reviewTitlePrefix}<em>{m.checkout.reviewTitleEm}</em></>} intro={m.checkout.intro} />
      <div className={`container ${s.layout}`}>
        <AnimatePresence mode="wait">
          {stage === 'form' ? (
            <motion.form key="form" className={s.form} onSubmit={toReview} noValidate initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: ease.silk }}>
              {errorCount ? <div className={s.errorBox} role="alert">{m.checkout.fixErrors(errorCount)}</div> : null}
              <fieldset className={s.section}>
                <legend className={s.legend}><span className={s.step}>{formatNumber(1, lang).padStart(2, lang === 'bn' ? '০' : '0')}</span> {m.checkout.stepContact}</legend>
                <TextField label={m.checkout.fullName} required autoComplete="name" value={form.name} onChange={(e) => set('name', e.target.value)} error={errors.name} />
                <div className={s.grid2}>
                  <TextField label={m.checkout.phone} required type="tel" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" value={form.phone} onChange={(e) => set('phone', e.target.value)} error={errors.phone} hint={m.checkout.phoneHint} />
                  <TextField label={m.checkout.email} optional type="email" autoComplete="email" value={form.email} onChange={(e) => set('email', e.target.value)} error={errors.email} />
                </div>
              </fieldset>
              <fieldset className={s.section}>
                <legend className={s.legend}><span className={s.step}>{formatNumber(2, lang).padStart(2, lang === 'bn' ? '০' : '0')}</span> {m.checkout.stepAddress}</legend>
                <div className={s.grid2}>
                  <SelectField label={m.checkout.district} required value={form.district} onChange={(e) => set('district', e.target.value)} error={errors.district}>
                    <option value="">{m.checkout.selectDistrict}</option>
                    {districts.map((d) => <option key={d} value={d}>{localizeDistrict(d, lang)}</option>)}
                  </SelectField>
                  <TextField label={m.checkout.area} required autoComplete="address-level3" value={form.area} onChange={(e) => set('area', e.target.value)} error={errors.area} />
                </div>
                <TextArea label={m.checkout.fullAddress} required autoComplete="street-address" placeholder={m.checkout.addressPlaceholder} value={form.address} onChange={(e) => set('address', e.target.value)} error={errors.address} />
                <TextArea label={m.checkout.orderNotes} optional placeholder={m.checkout.notesPlaceholder} value={form.notes} onChange={(e) => set('notes', e.target.value)} />
              </fieldset>
              <fieldset className={s.section}>
                <legend className={s.legend}><span className={s.step}>{formatNumber(3, lang).padStart(2, lang === 'bn' ? '০' : '0')}</span> {m.checkout.stepDelivery}</legend>
                <div className={s.options} role="radiogroup">
                  {([
                    { id: 'standard', title: m.checkout.standardTitle, body: m.checkout.standardBody, price: form.district ? (deliveryCharge(subtotal, form.district, 'standard') === 0 ? m.checkout.free : formatBDT(deliveryCharge(subtotal, form.district, 'standard'), lang)) : '—' },
                    { id: 'express', title: m.checkout.expressTitle, body: m.checkout.expressBody, price: formatBDT(DELIVERY.express, lang) },
                  ] as const).filter((o) => o.id !== 'express' || DELIVERY.expressOn).map((o) => (
                    <label key={o.id} className={cx(s.option, form.delivery === o.id && s.optionOn)}>
                      <input type="radio" name="delivery" value={o.id} checked={form.delivery === o.id} onChange={() => set('delivery', o.id)} />
                      <span><span className={s.optTitle}>{o.title}</span><br /><span className={s.optBody}>{o.body}</span></span>
                      <span className={s.optPrice}>{o.price}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <fieldset className={s.section}>
                <legend className={s.legend}><span className={s.step}>{formatNumber(4, lang).padStart(2, lang === 'bn' ? '০' : '0')}</span> {m.checkout.stepPayment}</legend>
                <div className={s.options} role="radiogroup">
                  {paymentMethods.map((method) => {
                    const label = lang === 'bn' ? method.label_bn : method.label_en
                    const body = lang === 'bn' ? method.body_bn : method.body_en
                    const isSelected = method.enabled && form.payment === method.id
                    return (
                      <label
                        key={method.id}
                        className={cx(
                          s.option,
                          isSelected && s.optionOn,
                          !method.enabled && s.optionDisabled,
                        )}
                      >
                        <input
                          type="radio"
                          name="payment"
                          value={method.id}
                          checked={isSelected}
                          disabled={!method.enabled}
                          onChange={() => {
                            if (method.enabled && method.id === 'cod') set('payment', 'cod')
                          }}
                        />
                        <span>
                          <span className={s.optTitle}>{label}</span>
                          <br />
                          <span className={s.optBody}>{body}</span>
                          {method.channels?.length ? (
                            <span className={s.payChips}>
                              {method.channels.map((ch) => (
                                <span key={ch.id} className={s.payChip}>
                                  {/* TODO: Replace with official {ch.label_en} media kit logo */}
                                  {ch.logoSrc ? <img src={ch.logoSrc} alt="" className={s.payChipLogo} /> : null}
                                  <span>{lang === 'bn' ? ch.label_bn : ch.label_en}</span>
                                </span>
                              ))}
                            </span>
                          ) : null}
                        </span>
                        {method.comingSoon ? <span className={s.soonTag}>{m.checkout.soon}</span> : <span />}
                      </label>
                    )
                  })}
                </div>
              </fieldset>
              <div>
                <Button type="submit" block arrow>{m.checkout.reviewOrderBtn}</Button>
                <p className={s.demo} style={{ marginTop: 12 }}>{m.checkout.reviewBeforeConfirm}</p>
              </div>
            </motion.form>
          ) : (
            <motion.div key="review" className={s.form} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: ease.silk }}>
              <div className={s.review}>
                <dl>
                  <dt>{m.checkout.reviewName}</dt><dd>{form.name}</dd>
                  <dt>{m.checkout.reviewPhone}</dt><dd>{form.phone}</dd>
                  {form.email ? <><dt>{m.checkout.email}</dt><dd>{form.email}</dd></> : null}
                  <dt>{m.checkout.reviewAddress}</dt><dd>{form.address}, {form.area}, {localizeDistrict(form.district, lang)}</dd>
                  {form.notes ? <><dt>{m.checkout.reviewNotes}</dt><dd>{form.notes}</dd></> : null}
                  <dt>{m.checkout.reviewDelivery}</dt><dd>{form.delivery === 'express' ? m.checkout.expressShort : m.checkout.standardShort}</dd>
                  <dt>{m.checkout.reviewPayment}</dt><dd>{m.checkout.codTitle}</dd>
                </dl>
              </div>
              <div style={{ display: 'grid', gap: 12 }}>
                {placeError ? <div className={s.errorBox} role="alert">{placeError}</div> : null}
                <Button block onClick={() => void confirm()} loading={placing}>{placing ? m.checkout.confirming : m.checkout.confirmDemoOrder}</Button>
                <Button variant="secondary" block onClick={() => setStage('form')}>{m.checkout.editDetails}</Button>
                <p className={s.demo}>{m.checkout.demoConfirmNote}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div className={s.side}>
          <OrderSummary lines={cart} subtotal={subtotal} delivery={delivery} showItems deliveryLabel={m.cart.delivery} />
        </div>
      </div>
    </div>
  )
}
