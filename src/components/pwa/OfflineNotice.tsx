import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { WifiOff, X } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { usePWA } from '../../hooks/usePWA'
import { ease } from '../../theme/motion'
import s from './OfflineNotice.module.css'

export function OfflineNotice() {
  const { m } = useLanguage()
  const { isOnline } = usePWA()
  const [dismissed, setDismissed] = useState(false)
  const reduce = useReducedMotion()

  useEffect(() => {
    if (isOnline) setDismissed(false)
  }, [isOnline])

  return (
    <AnimatePresence>
      {!isOnline && !dismissed ? (
        <motion.div
          role="status"
          aria-live="polite"
          className={s.banner}
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: -12 }}
          animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: -12 }}
          transition={{ duration: 0.3, ease: ease.silk }}
        >
          <span className={s.inner}>
            <WifiOff size={15} aria-hidden />
            <span>{m.pwa.offlineBanner}</span>
          </span>
          <button type="button" className={s.close} onClick={() => setDismissed(true)} aria-label={m.pwa.dismissOffline}>
            <X size={15} aria-hidden />
          </button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
