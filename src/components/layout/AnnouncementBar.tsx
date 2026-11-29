import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { X } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { getLocalizedPromotionCopy, usePromotions } from '../../hooks/usePromotions'
import { ease } from '../../theme/motion'
import s from './AnnouncementBar.module.css'

const DISMISS_KEY = 'bunon.announcement.dismissed.v1'

export function AnnouncementBar() {
  const { lang, m } = useLanguage()
  const { announcements } = usePromotions()
  const reduce = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [dismissed, setDismissed] = useState(() => {
    try {
      return window.sessionStorage.getItem(DISMISS_KEY) === '1'
    } catch {
      return false
    }
  })

  useEffect(() => {
    if (dismissed || !announcements.length) {
      document.documentElement.dataset.announcement = 'dismissed'
    } else {
      delete document.documentElement.dataset.announcement
    }
    return () => {
      delete document.documentElement.dataset.announcement
    }
  }, [dismissed, announcements.length])

  useEffect(() => {
    if (dismissed || reduce || announcements.length <= 1) return
    const id = window.setInterval(() => {
      setIndex((n) => (n + 1) % announcements.length)
    }, 4800)
    return () => window.clearInterval(id)
  }, [announcements.length, dismissed, reduce])

  if (dismissed || !announcements.length) return null

  const active = announcements[index % announcements.length]
  const copy = getLocalizedPromotionCopy(active, lang)

  const handleDismiss = () => {
    setDismissed(true)
    try {
      window.sessionStorage.setItem(DISMISS_KEY, '1')
    } catch {
      /* ignore */
    }
  }

  return (
    <div className={s.bar} role="region" aria-label="Announcements">
      <div className={s.inner}>
        <div className={s.stage} aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={`${active.id}-${lang}`}
              className={s.msg}
              initial={reduce ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: reduce ? 0.01 : 0.45, ease: ease.silk }}
            >
              <Link to={active.ctaLink} className={s.link}>
                {copy.title}
              </Link>
            </motion.p>
          </AnimatePresence>
        </div>
        <button
          type="button"
          className={s.dismiss}
          onClick={handleDismiss}
          aria-label={m.offers.dismissAnnouncement}
        >
          <X aria-hidden />
        </button>
      </div>
    </div>
  )
}
