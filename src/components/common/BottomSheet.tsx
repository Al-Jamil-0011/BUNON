import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useDragControls, useReducedMotion } from 'motion/react'
import { X } from 'lucide-react'
import { useEscape } from '../../hooks/useEscape'
import { useLockBodyScroll } from '../../hooks/useLockBodyScroll'
import { useOverlayPresence } from '../../hooks/useOverlayPresence'
import { ease } from '../../theme/motion'
import { cx } from '../../utils/format'
import { IconButton } from './IconButton'
import s from './BottomSheet.module.css'

type Props = {
  open: boolean
  onClose: () => void
  title?: ReactNode
  label: string
  children: ReactNode
  footer?: ReactNode
  compact?: boolean
  hideHeader?: boolean
}

/** Native-feeling bottom sheet with drag handle, swipe-to-close, focus trap, and safe-area padding. */
export function BottomSheet({ open, onClose, title, label, children, footer, compact = false, hideHeader = false }: Props) {
  const panel = useRef<HTMLDivElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  const dragControls = useDragControls()
  const reduce = useReducedMotion()

  useLockBodyScroll(open)
  useEscape(open, onClose)
  useOverlayPresence(open)

  useEffect(() => {
    if (open) {
      returnFocus.current = document.activeElement as HTMLElement
      window.setTimeout(() => panel.current?.focus(), 30)
    } else {
      returnFocus.current?.focus?.()
    }
  }, [open])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'Tab' || !panel.current) return
    const f = panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])')
    if (!f.length) return
    const first = f[0]
    const last = f[f.length - 1]
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
  }

  return createPortal(
    <AnimatePresence>
      {open ? (
        <>
          <motion.div
            key="sheet-scrim"
            className={s.scrim}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0.12 : 0.3 }}
            onClick={onClose}
            aria-hidden
          />
          <div className={s.wrap}>
            <motion.div
              key="sheet-panel"
              ref={panel}
              role="dialog"
              aria-modal="true"
              aria-label={label}
              tabIndex={-1}
              className={cx(s.sheet, compact && s.compact)}
              initial={reduce ? { opacity: 0 } : { y: '100%' }}
              animate={reduce ? { opacity: 1 } : { y: 0 }}
              exit={reduce ? { opacity: 0 } : { y: '100%' }}
              transition={{ duration: reduce ? 0.14 : 0.42, ease: ease.silk }}
              drag={reduce ? false : 'y'}
              dragControls={dragControls}
              dragListener={false}
              dragConstraints={{ top: 0 }}
              dragElastic={{ top: 0.04, bottom: 0.38 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 88 || info.velocity.y > 460) onClose()
              }}
              onKeyDown={onKeyDown}
            >
              <div
                className={s.dragZone}
                onPointerDown={(e) => {
                  if (!reduce) dragControls.start(e)
                }}
              >
                <div className={s.handleBar} aria-hidden>
                  <span className={s.handle} />
                </div>
                {!hideHeader ? (
                  <div className={s.head}>
                    <span className={s.title}>{title}</span>
                    <IconButton label="Close" onClick={onClose} onPointerDown={(e) => e.stopPropagation()}><X aria-hidden /></IconButton>
                  </div>
                ) : null}
              </div>
              <div className={s.body}>{children}</div>
              {footer ? <div className={s.foot}>{footer}</div> : null}
            </motion.div>
          </div>
        </>
      ) : null}
    </AnimatePresence>,
    document.body,
  )
}
