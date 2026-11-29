import type { CSSProperties } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { cx } from '../../utils/format'
import s from './Brand.module.css'
import {
  BRAND_ICON_ASSETS,
  BRAND_ICON_SIZE,
  type BrandIconVariant,
} from './brandAssets'

export interface BrandIconProps {
  /** Prepared monochrome icon variant matching background contrast rules. */
  variant?: BrandIconVariant
  /** Target rendered width (px or CSS unit). */
  width?: number | string
  /** Target rendered height (px or CSS unit). */
  height?: number | string
  alt?: string
  className?: string
  style?: CSSProperties
  /** Gentle breathing weave animation (used for loaders / empty states). */
  animate?: boolean
  /** Mark true when paired with visible wordmark or screen-reader link label. */
  decorative?: boolean
  /** Eagerly load critical header/navigation mark. */
  priority?: boolean
}

function resolveIconDimensions(width?: number | string, height?: number | string) {
  if (typeof width === 'number' && typeof height === 'number') {
    return { width, height }
  }
  if (typeof width === 'number') {
    return { width, height: Math.round(width / BRAND_ICON_SIZE.ratio) }
  }
  if (typeof height === 'number') {
    return { width: Math.round(height * BRAND_ICON_SIZE.ratio), height }
  }
  if (width !== undefined || height !== undefined) {
    return { width, height }
  }
  return { width: 56, height: Math.round(56 / BRAND_ICON_SIZE.ratio) }
}

/** Official BUNON secondary brand icon — the woven architectural B monogram. */
export function BrandIcon({
  variant = 'default',
  width,
  height,
  alt = 'BUNON',
  className,
  style,
  animate = false,
  decorative = false,
  priority = false,
}: BrandIconProps) {
  const reduced = useReducedMotion()
  const src = BRAND_ICON_ASSETS[variant]
  const dims = resolveIconDimensions(width, height)

  const imgStyle: CSSProperties = {
    width: typeof dims.width === 'number' ? `${dims.width}px` : dims.width,
    height: typeof dims.height === 'number' ? `${dims.height}px` : dims.height,
    aspectRatio: `${BRAND_ICON_SIZE.width} / ${BRAND_ICON_SIZE.height}`,
    ...style,
  }

  const image = (
    <img
      src={src}
      alt={decorative ? '' : alt}
      aria-hidden={decorative || undefined}
      width={Math.round(BRAND_ICON_SIZE.width)}
      height={Math.round(BRAND_ICON_SIZE.height)}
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
        initial={{ opacity: 0.78, scale: 0.96 }}
        animate={{ opacity: [0.84, 1, 0.84], scale: [0.985, 1.015, 0.985] }}
        transition={{ duration: 2.8, ease: 'easeInOut', repeat: Infinity }}
      >
        {image}
      </motion.span>
    )
  }

  return <span className={cx(s.wrapper, className)}>{image}</span>
}
