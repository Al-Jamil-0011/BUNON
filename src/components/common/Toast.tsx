import { AnimatePresence, motion } from 'motion/react'
import { Check } from 'lucide-react'
import { useStore } from '../../context/StoreContext'
import { ease } from '../../theme/motion'

export function Toast() {
  const { toast } = useStore()
  return (
    <div
      aria-live="polite"
      style={{
        position: 'fixed',
        left: '50%',
        bottom: 'calc(20px + var(--mobile-bottom-clearance, 0px))',
        zIndex: 'var(--z-toast)',
        transform: 'translateX(-50%)',
        pointerEvents: 'none',
        width: 'max-content',
        maxWidth: 'calc(100vw - 32px)',
        transition: 'bottom var(--dur-fast) var(--ease-out)',
      }}
    >
      <AnimatePresence>
        {toast ? (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.45, ease: ease.silk }}
            style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 18px', background: 'var(--color-ink)', color: 'var(--color-ivory)', fontSize: 'var(--fs-small)', fontWeight: 500 }}
          >
            <Check size={16} aria-hidden /> {toast.message}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
