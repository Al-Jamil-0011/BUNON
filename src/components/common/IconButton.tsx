import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { useLanguage } from '../../context/LanguageContext'
import { cx, formatNumber } from '../../utils/format'
import s from './IconButton.module.css'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { label: string; count?: number; children: ReactNode }

export function IconButton({ label, count, className, children, ...rest }: Props) {
  const { lang } = useLanguage()
  return (
    <button type="button" aria-label={count ? `${label} (${formatNumber(count, lang)})` : label} className={cx(s.icon, className)} {...rest}>
      {children}
      <AnimatePresence>
        {count ? (
          <motion.span
            key={count}
            className={s.count}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.4, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 28 }}
            aria-hidden
          >
            {formatNumber(count, lang)}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </button>
  )
}

type LinkProps = { to: string; label: string; count?: number; className?: string; children: ReactNode }

export function IconLink({ to, label, count, className, children }: LinkProps) {
  const { lang } = useLanguage()
  return (
    <Link to={to} aria-label={count ? `${label} (${formatNumber(count, lang)})` : label} className={cx(s.icon, className)}>
      {children}
      {count ? <span className={s.count} aria-hidden>{formatNumber(count, lang)}</span> : null}
    </Link>
  )
}
