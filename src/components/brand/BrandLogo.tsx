import type { CSSProperties } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { duration, ease } from '../../theme/motion'
import { cx } from '../../utils/format'
import s from './Brand.module.css'
import {
  PRIMARY_LOGO_ASSETS,
  PRIMARY_LOGO_SIZE,
  type PrimaryLogoVariant,
} from './brandAssets'

export interface BrandLogoProps {
  /** Surface-matched prepared SVG variant. Default: Forest Green + Antique Brass. */
  variant?: PrimaryLogoVariant
  /** Target rendered width (px number or CSS length). If omitted while height is given, computed from SVG ratio. */
  width?: number | string
  /** Target rendered height (px number or CSS length). If omitted while width is given, computed from SVG ratio. */
  height?: number | string
  alt?: string
  className?: string
  style?: CSSProperties
  /** Subtle entrance reveal respecting prefers-reduced-motion. */
  animate?: boolean
  /** Mark decorative when sibling accessible label describes the link/heading. */
  decorative?: boolean
  /** Eagerly load hero/header brand asset. */
  priority?: boolean
}

function resolveLogoDimensions(width?: number | string, height?: number | string) {
  if (typeof width === 'number' && typeof height === 'number') {
    return { width, height }
  }
  if (typeof width === 'number') {
    return { width, height: Math.round(width / PRIMARY_LOGO_SIZE.ratio) }
  }
  if (typeof height === 'number') {
    return { width: Math.round(height * PRIMARY_LOGO_SIZE.ratio), height }
  }
  if (width !== undefined || height !== undefined) {
    return { width, height }
  }
  return { width: 120, height: Math.round(120 / PRIMARY_LOGO_SIZE.ratio) }
}

/** Official BUNON primary needle-and-thread wordmark logo SVG. */
export function BrandLogo({
  variant = 'default',
  width,
  height,
  alt = 'BUNON',
  className,
  style,
  animate = false,
  decorative = false,
  priority = false,
}: BrandLogoProps) {
  const reduced = useReducedMotion()
  const src = PRIMARY_LOGO_ASSETS[variant]
  const dims = resolveLogoDimensions(width, height)

  const imgStyle: CSSProperties = {
    width: typeof dims.width === 'number' ? `${dims.width}px` : dims.width,
    height: typeof dims.height === 'number' ? `${dims.height}px` : dims.height,
    aspectRatio: `${PRIMARY_LOGO_SIZE.width} / ${PRIMARY_LOGO_SIZE.height}`,
    ...style,
  }

  const image = (
    <img
      src={src}
      alt={decorative ? '' : alt}
      aria-hidden={decorative || undefined}
      width={Math.round(PRIMARY_LOGO_SIZE.width)}
      height={Math.round(PRIMARY_LOGO_SIZE.height)}
      decoding="async"
      fetchPriority={priority ? 'high' : undefined}
      className={s.img}
      style={imgStyle}
    />
  )

  if (animate && !reduced) {
    return (
      <motion.span
        className={cx(s.wrapper, className)}
        initial={{ opacity: 0.72, y: 3 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: duration.base, ease: ease.silk }}
      >
        {image}
      </motion.span>
    )
  }

  return <span className={cx(s.wrapper, className)}>{image}</span>
}
