import { useState } from 'react'
import { Mail, MapPin, Phone } from 'lucide-react'
import { site } from '../data/site'
import { BD_PHONE } from '../data/bangladesh'
import { PageHeader } from '../components/common/PageHeader'
import { TextArea, TextField, SelectField } from '../components/forms/Field'
import { Button } from '../components/common/Button'
import { usePageTitle } from '../hooks/usePageTitle'
import s from './ContactPage.module.css'

export default function ContactPage() {
  usePageTitle('Contact')
  const [f, setF] = useState({ name: '', contact: '', topic: 'Order', message: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const er: Record<string, string> = {}
    if (f.name.trim().length < 2) er.name = 'Please enter your name.'
    const c = f.contact.trim().replace(/[\s-]/g, '')
    if (!BD_PHONE.test(c) && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c)) er.contact = 'Enter a valid email or Bangladeshi mobile number.'
    if (f.message.trim().length < 10) er.message = 'Please write a short message (10+ characters).'
    setErrors(er)
    if (Object.keys(er).length) return
    setState('sending')
    window.setTimeout(() => setState('sent'), 800)
  }

  return (
    <>
      <PageHeader crumbs={[{ label: 'Contact' }]} kicker="We’re here to help" title={<>Get in <em>touch</em></>} intro="Questions about sizing, an order or our pieces — write to us and we will respond as soon as we can." />
      <div className={`container ${s.layout}`}>
        <aside className={s.info}>
          <div className={s.item}><Mail aria-hidden /><div><strong>Email</strong><a href={`mailto:${site.contact.email}`}>{site.contact.email}</a></div></div>
          <div className={s.item}><Phone aria-hidden /><div><strong>Phone</strong><span>{site.contact.phone}</span></div></div>
          <div className={s.item}><MapPin aria-hidden /><div><strong>Location</strong><span>{site.contact.address}</span></div></div>
          <p className={s.note}>Contact details are placeholders until BUNON confirms them.</p>
        </aside>
        {state === 'sent' ? (
          <div className={s.sent} role="status">
            <h2 className="t-display-s">Thank you, {f.name.split(' ')[0]}.</h2>
            <p>Your message was captured in this demo only — it was not sent to anyone.</p>
            <Button variant="secondary" onClick={() => { setF({ name: '', contact: '', topic: 'Order', message: '' }); setState('idle') }}>Write another message</Button>
          </div>
        ) : (
          <form className={s.form} onSubmit={submit} noValidate>
            <div className={s.grid2}>
              <TextField label="Name" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} error={errors.name} autoComplete="name" />
              <TextField label="Email or phone" required value={f.contact} onChange={(e) => setF({ ...f, contact: e.target.value })} error={errors.contact} />
            </div>
            <SelectField label="Topic" value={f.topic} onChange={(e) => setF({ ...f, topic: e.target.value })}>
              {['Order', 'Sizing', 'Exchange', 'Product question', 'Other'].map((t) => <option key={t}>{t}</option>)}
            </SelectField>
            <TextArea label="Message" required rows={6} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} error={errors.message} />
            <div><Button type="submit" arrow loading={state === 'sending'}>{state === 'sending' ? 'Sending' : 'Send message'}</Button></div>
          </form>
        )}
      </div>
    </>
  )
}
