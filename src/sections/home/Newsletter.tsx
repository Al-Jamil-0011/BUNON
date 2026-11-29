import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { site } from '../../data/site'
import { WovenMark } from '../../components/brand/Wordmark'
import { Reveal } from '../../components/animations/Reveal'
import s from './Newsletter.module.css'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function Newsletter() {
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
          <WovenMark className={s.mark} />
          <h2 id="newsletter-title" className="t-display-m">{site.newsletter.title}</h2>
          <p className={`t-body-l ${s.body}`}>{site.newsletter.body}</p>
          <AnimatePresence mode="wait">
            {state === 'done' ? (
              <motion.p key="done" className={s.success} role="status" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                Thank you — you’re on the list. (Demo: no email was sent or stored.)
              </motion.p>
            ) : (
              <motion.form key="form" className={s.form} onSubmit={submit} noValidate exit={{ opacity: 0 }}>
                <div className={s.field}>
                  <label htmlFor="newsletter-email" className="sr-only">Email address</label>
                  <input
                    id="newsletter-email"
                    type="email"
                    className={s.input}
                    placeholder="Your email address"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); if (state === 'error') setState('idle') }}
                    aria-invalid={state === 'error'}
                    aria-describedby={state === 'error' ? 'newsletter-error' : undefined}
                    autoComplete="email"
                  />
                  <button type="submit" className={s.submit} disabled={state === 'loading'}>
                    {state === 'loading' ? 'Joining…' : 'Subscribe'} <ArrowRight aria-hidden />
                  </button>
                </div>
                {state === 'error' ? <p id="newsletter-error" className={s.error} role="alert">Please enter a valid email address.</p> : null}
                <p className={s.fine}>By subscribing you agree to receive emails from BUNON. Unsubscribe any time.</p>
              </motion.form>
            )}
          </AnimatePresence>
        </Reveal>
      </div>
    </section>
  )
}
