import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import { useEscape } from '../../hooks/useEscape'
import { useLockBodyScroll } from '../../hooks/useLockBodyScroll'
import { useOverlayPresence } from '../../hooks/useOverlayPresence'
import { ease } from '../../theme/motion'
import { IconButton } from './IconButton'
import s from './Modal.module.css'

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEscape(open, onClose)
  useLockBodyScroll(open)
  useOverlayPresence(open)
  useEffect(() => { if (open) window.setTimeout(() => ref.current?.focus(), 30) }, [open])
  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div className={s.scrim} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
          <motion.div ref={ref} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} className={s.dialog} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 24, opacity: 0 }} transition={{ duration: 0.5, ease: ease.silk }}>
            <IconButton label="Close" className={s.close} onClick={onClose}><X aria-hidden /></IconButton>
            <h2 className={s.title}>{title}</h2>
            {children}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  )
}
