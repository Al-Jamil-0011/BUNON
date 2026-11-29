import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { RefreshCw, X } from 'lucide-react'
import { usePWA } from '../../hooks/usePWA'
import { ease } from '../../theme/motion'
import s from './UpdateToast.module.css'

export function UpdateToast() {
  const { needRefresh, applyUpdate, dismissUpdateToast } = usePWA()
  const reduce = useReducedMotion()

  return (
    <div className={s.wrap} aria-live="polite">
      <AnimatePresence>
        {needRefresh ? (
          <motion.div
            key="sw-update"
            role="status"
            className={s.toast}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 14 }}
            transition={{ duration: reduce ? 0.12 : 0.35, ease: ease.silk }}
          >
            <span className={s.text}>New version available</span>
            <button type="button" className={s.refresh} onClick={applyUpdate}>
              <RefreshCw size={14} aria-hidden />
              Refresh
            </button>
            <button type="button" className={s.close} onClick={dismissUpdateToast} aria-label="Dismiss update notification">
              <X size={16} aria-hidden />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
