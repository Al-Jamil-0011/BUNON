import { useId, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Plus } from 'lucide-react'
import { ease } from '../../theme/motion'
import { cx } from '../../utils/format'
import s from './Accordion.module.css'

type Props = { title: ReactNode; children: ReactNode; defaultOpen?: boolean; compact?: boolean; className?: string }

export function AccordionItem({ title, children, defaultOpen = false, compact, className }: Props) {
  const [open, setOpen] = useState(defaultOpen)
  const id = useId()
  return (
    <div className={cx(s.item, open && s.open, compact && s.compact, className)}>
      <h3 style={{ margin: 0 }}>
        <button type="button" className={s.trigger} aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
          <span>{title}</span>
          <Plus aria-hidden />
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div id={id} role="region" className={s.panel} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease: ease.inOut }}>
            <div className={s.inner}>{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
