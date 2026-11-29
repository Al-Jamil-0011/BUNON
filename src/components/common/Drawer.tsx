import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import { useEscape } from '../../hooks/useEscape'
import { useLockBodyScroll } from '../../hooks/useLockBodyScroll'
import { useOverlayPresence } from '../../hooks/useOverlayPresence'
import { ease } from '../../theme/motion'
import { IconButton } from './IconButton'
import { cx } from '../../utils/format'
import s from './Drawer.module.css'

type Props = {
  open: boolean
  onClose: () => void
  side?: 'left' | 'right'
  title: ReactNode
  label: string
  children: ReactNode
  footer?: ReactNode
  headStart?: ReactNode
}

/** Accessible side drawer: focus moves in, Escape / scrim closes, focus is restored on close. */
export function Drawer({ open, onClose, side = 'right', title, label, children, footer, headStart }: Props) {
  const panel = useRef<HTMLDivElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  useLockBodyScroll(open)
  useEscape(open, onClose)
  useOverlayPresence(open)

  useEffect(() => {
    if (open) {
      returnFocus.current = document.activeElement as HTMLElement
      window.setTimeout(() => panel.current?.focus(), 30)
    } else returnFocus.current?.focus?.()
  }, [open])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'Tab' || !panel.current) return
    const f = panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])')
    if (!f.length) return
    const first = f[0], last = f[f.length - 1]
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
  }

  const x = side === 'right' ? '100%' : '-100%'
  return createPortal(
    <AnimatePresence>
      {open ? (
        <>
          <motion.div key="scrim" className={s.scrim} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} onClick={onClose} aria-hidden />
          <motion.div
            key="panel"
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            tabIndex={-1}
            className={cx(s.panel, s[side])}
            initial={{ x }}
            animate={{ x: 0 }}
            exit={{ x }}
            transition={{ duration: 0.6, ease: ease.silk }}
            onKeyDown={onKeyDown}
          >
            <div className={s.head}>
              {headStart ?? <span className={s.title}>{title}</span>}
              <IconButton label="Close" onClick={onClose}><X aria-hidden /></IconButton>
            </div>
            <div className={s.body}>{children}</div>
            {footer ? <div className={s.foot}>{footer}</div> : null}
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>,
    document.body,
  )
}
