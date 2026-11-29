import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { BrandIcon } from '../../components/brand/BrandIcon'
import { Reveal } from '../../components/animations/Reveal'
import s from './Newsletter.module.css'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function Newsletter() {
  const { m } = useLanguage()
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'error' | 'loading' | 'done'>('idle')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!EMAIL.test(email.trim())) { setState('error'); return }
    setState('loading')
    // Demo only — nothing is sent. Replace with the newsletter API in the backend phase.
    window.setTimeout(() => setState('done'), 700)
  }

  return (
    <section className={`surface-white ${s.section}`} aria-labelledby="newsletter-title">
      <div className="container">
        <Reveal className={s.inner}>
          <BrandIcon variant="forest" height={56} className={s.mark} decorative />
          <h2 id="newsletter-title" className="t-display-m">{m.home.newsletterTitle}</h2>
          <p className={`t-body-l ${s.body}`}>{m.home.newsletterBody}</p>
          <AnimatePresence mode="wait">
            {state === 'done' ? (
              <motion.p key="done" className={s.success} role="status" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                {m.home.newsletterSuccess}
              </motion.p>
            ) : (
              <motion.form key="form" className={s.form} onSubmit={submit} noValidate exit={{ opacity: 0 }}>
                <div className={s.field}>
                  <label htmlFor="newsletter-email" className="sr-only">{m.home.newsletterLabel}</label>
                  <input
                    id="newsletter-email"
                    type="email"
                    className={s.input}
                    placeholder={m.home.newsletterPlaceholder}
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); if (state === 'error') setState('idle') }}
                    aria-invalid={state === 'error'}
                    aria-describedby={state === 'error' ? 'newsletter-error' : undefined}
                    autoComplete="email"
                  />
                  <button type="submit" className={s.submit} disabled={state === 'loading'}>
                    {state === 'loading' ? m.home.newsletterLoading : m.home.newsletterSubmit} <ArrowRight aria-hidden />
                  </button>
                </div>
                {state === 'error' ? <p id="newsletter-error" className={s.error} role="alert">{m.home.newsletterError}</p> : null}
                <p className={s.fine}>{m.home.newsletterFine}</p>
              </motion.form>
            )}
          </AnimatePresence>
        </Reveal>
      </div>
    </section>
  )
}
