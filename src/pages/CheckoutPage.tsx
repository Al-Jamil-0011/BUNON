import { useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useStore, deliveryCharge } from '../context/StoreContext'
import { districts, BD_PHONE } from '../data/bangladesh'
import { PageHeader } from '../components/common/PageHeader'
import { OrderSummary } from '../components/cart/OrderSummary'
import { Button } from '../components/common/Button'
import { TextField, TextArea, SelectField } from '../components/forms/Field'
import { WovenMark } from '../components/brand/Wordmark'
import { usePageTitle } from '../hooks/usePageTitle'
import { ease } from '../theme/motion'
import { cx, formatBDT } from '../utils/format'
import s from './CheckoutPage.module.css'

type Form = { name: string; phone: string; email: string; district: string; area: string; address: string; notes: string; delivery: 'standard' | 'express'; payment: 'cod' | 'online' }
type Errors = Partial<Record<keyof Form, string>>
const initial: Form = { name: '', phone: '', email: '', district: '', area: '', address: '', notes: '', delivery: 'standard', payment: 'cod' }

function validate(f: Form): Errors {
  const e: Errors = {}
  if (f.name.trim().length < 2) e.name = 'Please enter your full name.'
  if (!BD_PHONE.test(f.phone.replace(/[\s-]/g, ''))) e.phone = 'Enter a valid Bangladeshi mobile number, e.g. 01712345678.'
  if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email)) e.email = 'Enter a valid email address or leave it empty.'
  if (!f.district) e.district = 'Please choose your district.'
  if (f.area.trim().length < 2) e.area = 'Please enter your area / thana.'
  if (f.address.trim().length < 8) e.address = 'Please enter your full delivery address (house, road, landmark).'
  if (f.payment === 'online') e.payment = 'Online payment is not available in this demo — please choose Cash on Delivery.'
  return e
}

export default function CheckoutPage() {
  const { cart, subtotal, clearCart } = useStore()
  const [form, setForm] = useState<Form>(initial)
  const [errors, setErrors] = useState<Errors>({})
  const [stage, setStage] = useState<'form' | 'review' | 'done'>('form')
  const [placing, setPlacing] = useState(false)
  const [reference, setReference] = useState('')
  const topRef = useRef<HTMLDivElement>(null)
  usePageTitle('Checkout')

  const delivery = useMemo(() => (form.district ? deliveryCharge(subtotal, form.district, form.delivery) : null), [subtotal, form.district, form.delivery])
  const set = <K extends keyof Form>(k: K, v: Form[K]) => { setForm((f) => ({ ...f, [k]: v })); if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined })) }
  const scrollTop = () => topRef.current?.scrollIntoView({ behavior: 'smooth' })

  const toReview = (e: React.FormEvent) => {
    e.preventDefault()
    const v = validate(form)
    setErrors(v)
    if (Object.keys(v).length) { window.setTimeout(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(), 50); return }
    setStage('review'); scrollTop()
  }
  const confirm = () => {
    setPlacing(true)
    window.setTimeout(() => {
      setReference(`DEMO-${Date.now().toString().slice(-6)}`)
      clearCart(); setPlacing(false); setStage('done'); scrollTop()
    }, 900)
  }

  if (stage === 'done') {
    return (
      <div ref={topRef} className={`container ${s.done}`}>
        <WovenMark animate />
        <p className="t-label t-subtle">Demo checkout complete</p>
        <h1 className="t-display-m">Thank you, {form.name.split(' ')[0]}.</h1>
        <p>This is a <strong>demonstration storefront</strong>: no real order was placed, no payment was taken and no one will contact you. Your demo reference is <span className={s.ref}>{reference}</span>.</p>
        <Button to="/shop" arrow>Continue exploring</Button>
      </div>
    )
  }

  if (!cart.length) {
    return (
      <div className={`container ${s.done}`}>
        <h1 className="t-display-m">Your bag is empty</h1>
        <p>Add a piece to your bag to continue to checkout.</p>
        <Button to="/shop" arrow>Explore the collection</Button>
      </div>
    )
  }

  const errorCount = Object.values(errors).filter(Boolean).length

  return (
    <div ref={topRef}>
      <PageHeader crumbs={[{ label: 'Bag', href: '/cart' }, { label: 'Checkout' }]} title={stage === 'form' ? 'Checkout' : <>Review your <em>order</em></>} intro="Demo checkout — your details stay in this browser and no order is placed." />
      <div className={`container ${s.layout}`}>
        <AnimatePresence mode="wait">
          {stage === 'form' ? (
            <motion.form key="form" className={s.form} onSubmit={toReview} noValidate initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: ease.silk }}>
              {errorCount ? <div className={s.errorBox} role="alert">Please correct {errorCount} {errorCount === 1 ? 'field' : 'fields'} below.</div> : null}
              <fieldset className={s.section}>
                <legend className={s.legend}><span className={s.step}>01</span> Contact</legend>
                <TextField label="Full name" required autoComplete="name" value={form.name} onChange={(e) => set('name', e.target.value)} error={errors.name} />
                <div className={s.grid2}>
                  <TextField label="Phone number" required type="tel" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" value={form.phone} onChange={(e) => set('phone', e.target.value)} error={errors.phone} hint="We use this for delivery updates." />
                  <TextField label="Email" optional type="email" autoComplete="email" value={form.email} onChange={(e) => set('email', e.target.value)} error={errors.email} />
                </div>
              </fieldset>
              <fieldset className={s.section}>
                <legend className={s.legend}><span className={s.step}>02</span> Delivery address</legend>
                <div className={s.grid2}>
                  <SelectField label="District" required value={form.district} onChange={(e) => set('district', e.target.value)} error={errors.district}>
                    <option value="">Select district</option>
                    {districts.map((d) => <option key={d} value={d}>{d}</option>)}
                  </SelectField>
                  <TextField label="Area / Thana" required autoComplete="address-level3" value={form.area} onChange={(e) => set('area', e.target.value)} error={errors.area} />
                </div>
                <TextArea label="Full address" required autoComplete="street-address" placeholder="House, road, block, landmark" value={form.address} onChange={(e) => set('address', e.target.value)} error={errors.address} />
                <TextArea label="Order notes" optional placeholder="Anything we should know about delivery?" value={form.notes} onChange={(e) => set('notes', e.target.value)} />
              </fieldset>
              <fieldset className={s.section}>
                <legend className={s.legend}><span className={s.step}>03</span> Delivery method</legend>
                <div className={s.options} role="radiogroup">
                  {([
                    { id: 'standard', title: 'Standard delivery', body: 'Inside Dhaka ৳80 · Outside Dhaka ৳150 · complimentary over ৳6,000 (demo)', price: form.district ? (deliveryCharge(subtotal, form.district, 'standard') === 0 ? 'Free' : formatBDT(deliveryCharge(subtotal, form.district, 'standard'))) : '—' },
                    { id: 'express', title: 'Express delivery', body: 'Priority dispatch (demo)', price: formatBDT(200) },
                  ] as const).map((o) => (
                    <label key={o.id} className={cx(s.option, form.delivery === o.id && s.optionOn)}>
                      <input type="radio" name="delivery" value={o.id} checked={form.delivery === o.id} onChange={() => set('delivery', o.id)} />
                      <span><span className={s.optTitle}>{o.title}</span><br /><span className={s.optBody}>{o.body}</span></span>
                      <span className={s.optPrice}>{o.price}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <fieldset className={s.section}>
                <legend className={s.legend}><span className={s.step}>04</span> Payment</legend>
                <div className={s.options} role="radiogroup" aria-describedby={errors.payment ? 'pay-err' : undefined}>
                  <label className={cx(s.option, form.payment === 'cod' && s.optionOn)}>
                    <input type="radio" name="payment" checked={form.payment === 'cod'} onChange={() => set('payment', 'cod')} />
                    <span><span className={s.optTitle}>Cash on Delivery</span><br /><span className={s.optBody}>Pay in cash when your order arrives.</span></span>
                    <span />
                  </label>
                  <label className={cx(s.option, form.payment === 'online' && s.optionOn)}>
                    <input type="radio" name="payment" checked={form.payment === 'online'} onChange={() => set('payment', 'online')} />
                    <span><span className={s.optTitle}>Online payment</span><br /><span className={s.optBody}>bKash, Nagad and cards — coming in the backend phase.</span></span>
                    <span className={s.optBody}>Soon</span>
                  </label>
                </div>
                {errors.payment ? <p id="pay-err" className={s.errorBox} role="alert">{errors.payment}</p> : null}
              </fieldset>
              <div>
                <Button type="submit" block arrow>Review order</Button>
                <p className={s.demo} style={{ marginTop: 12 }}>You can review everything before confirming.</p>
              </div>
            </motion.form>
          ) : (
            <motion.div key="review" className={s.form} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: ease.silk }}>
              <div className={s.review}>
                <dl>
                  <dt>Name</dt><dd>{form.name}</dd>
                  <dt>Phone</dt><dd>{form.phone}</dd>
                  {form.email ? <><dt>Email</dt><dd>{form.email}</dd></> : null}
                  <dt>Address</dt><dd>{form.address}, {form.area}, {form.district}</dd>
                  {form.notes ? <><dt>Notes</dt><dd>{form.notes}</dd></> : null}
                  <dt>Delivery</dt><dd>{form.delivery === 'express' ? 'Express' : 'Standard'}</dd>
                  <dt>Payment</dt><dd>Cash on Delivery</dd>
                </dl>
              </div>
              <div style={{ display: 'grid', gap: 12 }}>
                <Button block onClick={confirm} loading={placing}>{placing ? 'Confirming' : 'Confirm demo order'}</Button>
                <Button variant="secondary" block onClick={() => setStage('form')}>Edit details</Button>
                <p className={s.demo}>Demo only — confirming will not place a real order or take payment.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div className={s.side}>
          <OrderSummary lines={cart} subtotal={subtotal} delivery={delivery} showItems deliveryLabel="Delivery" />
        </div>
      </div>
    </div>
  )
}
