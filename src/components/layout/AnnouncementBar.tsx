import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useLanguage } from '../../context/LanguageContext'
import { ease } from '../../theme/motion'
import s from './AnnouncementBar.module.css'

export function AnnouncementBar() {
  const { m } = useLanguage()
  const [i, setI] = useState(0)
  const reduce = useReducedMotion()
  const messages = m.site.announcements
  useEffect(() => {
    if (reduce) return
    const t = window.setInterval(() => setI((n) => (n + 1) % messages.length), 4800)
    return () => window.clearInterval(t)
  }, [messages.length, reduce])
  return (
    <div className={s.bar} role="region" aria-label="Announcements">
      <div className={s.inner} aria-live="polite">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.p
            key={i}
            className={s.msg}
            initial={{ y: '110%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '-110%', opacity: 0 }}
            transition={{ duration: 0.7, ease: ease.silk }}
          >
            {messages[i % messages.length]}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  )
}
