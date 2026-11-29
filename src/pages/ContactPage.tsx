import { useState } from 'react'
import { Mail, MapPin, Phone } from 'lucide-react'
import { site } from '../data/site'
import { BD_PHONE } from '../data/bangladesh'
import { useLanguage } from '../context/LanguageContext'
import { PageHeader } from '../components/common/PageHeader'
import { TextArea, TextField, SelectField } from '../components/forms/Field'
import { Button } from '../components/common/Button'
import { usePageTitle } from '../hooks/usePageTitle'
import s from './ContactPage.module.css'

export default function ContactPage() {
  const { m } = useLanguage()
  usePageTitle(m.contact.crumb)
  const [f, setF] = useState({ name: '', contact: '', topic: m.contact.topics[0] as string, message: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const er: Record<string, string> = {}
    if (f.name.trim().length < 2) er.name = m.contact.errName
    const c = f.contact.trim().replace(/[\s-]/g, '')
    if (!BD_PHONE.test(c) && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c)) er.contact = m.contact.errContact
    if (f.message.trim().length < 10) er.message = m.contact.errMessage
    setErrors(er)
    if (Object.keys(er).length) return
    setState('sending')
    window.setTimeout(() => setState('sent'), 800)
  }

  return (
    <>
      <PageHeader crumbs={[{ label: m.contact.crumb }]} kicker={m.contact.kicker} title={<>{m.contact.titlePrefix}<em>{m.contact.titleEm}</em></>} intro={m.contact.intro} />
      <div className={`container ${s.layout}`}>
        <aside className={s.info}>
          <div className={s.item}><Mail aria-hidden /><div><strong>{m.contact.email}</strong><a href={`mailto:${site.contact.email}`}>{site.contact.email}</a></div></div>
          <div className={s.item}><Phone aria-hidden /><div><strong>{m.contact.phone}</strong><span>{site.contact.phone}</span></div></div>
          <div className={s.item}><MapPin aria-hidden /><div><strong>{m.contact.location}</strong><span>{m.site.address}</span></div></div>
          <p className={s.note}>{m.contact.placeholderNote}</p>
        </aside>
        {state === 'sent' ? (
          <div className={s.sent} role="status">
            <h2 className="t-display-s">{m.contact.sentTitle(f.name.split(' ')[0])}</h2>
            <p>{m.contact.sentBody}</p>
            <Button variant="secondary" onClick={() => { setF({ name: '', contact: '', topic: m.contact.topics[0], message: '' }); setState('idle') }}>{m.contact.sendAnother}</Button>
          </div>
        ) : (
          <form className={s.form} onSubmit={submit} noValidate>
            <div className={s.grid2}>
              <TextField label={m.contact.nameLabel} required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} error={errors.name} autoComplete="name" />
              <TextField label={m.contact.emailOrPhoneLabel} required value={f.contact} onChange={(e) => setF({ ...f, contact: e.target.value })} error={errors.contact} />
            </div>
            <SelectField label={m.contact.topicLabel} value={f.topic} onChange={(e) => setF({ ...f, topic: e.target.value })}>
              {m.contact.topics.map((t) => <option key={t}>{t}</option>)}
            </SelectField>
            <TextArea label={m.contact.messageLabel} required rows={6} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} error={errors.message} />
            <div><Button type="submit" arrow loading={state === 'sending'}>{state === 'sending' ? m.contact.sending : m.contact.send}</Button></div>
          </form>
        )}
      </div>
    </>
  )
}
