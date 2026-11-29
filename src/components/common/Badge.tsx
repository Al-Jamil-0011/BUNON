import type { ReactNode } from 'react'
import { cx } from '../../utils/format'
import s from './Badge.module.css'

export function Badge({
  children,
  tone = 'default',
  className,
}: {
  children: ReactNode
  tone?: 'default' | 'brand' | 'accent' | 'muted'
  className?: string
}) {
  return <span className={cx(s.badge, tone !== 'default' && s[tone], className)}>{children}</span>
}
