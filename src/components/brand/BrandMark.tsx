import { cx } from '../../utils/format'
import s from './Brand.module.css'
import { BrandIcon } from './BrandIcon'

export interface BrandMarkProps {
  /** Compact lockup variant tuned for dark hero overlays vs light Ivory/Stone chrome. */
  variant?: 'default' | 'white' | 'ink'
  size?: 'sm' | 'md'
  className?: string
  decorative?: boolean
  priority?: boolean
}

/**
 * Compact horizontal lockup pairing the woven B monogram icon with tracked BUNON typography.
 * Purpose-built for tight mobile top bars where the ornate tall Primary Logo would lose small-size readability.
 */
export function BrandMark({
  variant = 'default',
  size = 'sm',
  className,
  decorative = true,
  priority = true,
}: BrandMarkProps) {
  const iconHeight = size === 'sm' ? 25 : 29
  const iconVariant = variant === 'white' ? 'white' : variant === 'ink' ? 'ink' : 'default'
  const toneClass = variant === 'white' ? s.toneWhite : variant === 'ink' ? s.toneInk : s.toneDefault
  const sizeClass = size === 'sm' ? s.markSm : s.markMd

  return (
    <span className={cx(s.markLockup, sizeClass, toneClass, className)} aria-hidden={decorative || undefined}>
      <BrandIcon variant={iconVariant} height={iconHeight} decorative priority={priority} />
      <span className={s.markWord}>BUNON</span>
    </span>
  )
}
