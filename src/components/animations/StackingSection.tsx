import { useRef, type ReactNode } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { cx } from '../../utils/format'
import s from './StackingSection.module.css'

type StackingSectionProps = {
  children: ReactNode
  zIndex: number
  /** Disable exit scale/dimming if this is the top-most card or stacking is toggled off. */
  disabled?: boolean
  /** Disable incoming top shadow/radius animation for the first card in the stack. */
  isFirstInStack?: boolean
  className?: string
}

/**
 * Sticky card-stacking scroll container:
 * - Incoming sections slide up cleanly over the previous section with rounded top corners (24px → 0) & soft elevation.
 * - Covered sections gently scale down (1 → 0.92 desktop / 0.96 mobile), darken (brightness 1 → 0.6 / 0.72), and round (0 → 24px).
 * - Respects prefers-reduced-motion by disabling sticky stacking & scaling in favor of a simple fade.
 */
export function StackingSection({
  children,
  zIndex,
  disabled = false,
  isFirstInStack = false,
  className,
}: StackingSectionProps) {
  const outerRef = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const isMobile = useMediaQuery('(max-width: 767px)')

  const { scrollYProgress: entryProgress } = useScroll({
    target: outerRef,
    offset: ['start end', 'start start'],
  })

  const { scrollYProgress: exitProgress } = useScroll({
    target: outerRef,
    offset: ['end end', 'end start'],
  })

  const maxRadius = isMobile ? 16 : 24
  const endScale = isMobile ? 0.96 : 0.92
  const endBrightness = isMobile ? 0.72 : 0.6

  const scale = useTransform(exitProgress, [0, 1], [1, endScale])
  const brightness = useTransform(exitProgress, [0, 1], [1, endBrightness])
  const filter = useTransform(brightness, (b) => `brightness(${b.toFixed(3)})`)

  const topRadius = useTransform(
    [entryProgress, exitProgress],
    ([entry, exit]: number[]) => {
      if (!isFirstInStack && entry < 1) {
        return `${Math.round((1 - entry) * maxRadius)}px`
      }
      if (exit > 0) {
        return `${Math.round(exit * maxRadius)}px`
      }
      return '0px'
    },
  )

  const bottomRadius = useTransform(exitProgress, (exit) =>
    exit > 0 ? `${Math.round(exit * maxRadius)}px` : '0px',
  )

  if (reduce || disabled) {
    return (
      <motion.div
        ref={outerRef}
        className={cx(s.outer, className)}
        style={{ zIndex }}
        initial={reduce ? { opacity: 0 } : false}
        whileInView={reduce ? { opacity: 1 } : undefined}
        viewport={{ once: true, margin: '0px 0px -10% 0px' }}
        transition={{ duration: 0.45 }}
      >
        <div className={s.reduced}>{children}</div>
      </motion.div>
    )
  }

  return (
    <div ref={outerRef} className={cx(s.outer, className)} style={{ zIndex }}>
      <motion.div
        className={s.sticky}
        style={{
          scale,
          filter,
          borderTopLeftRadius: topRadius,
          borderTopRightRadius: topRadius,
          borderBottomLeftRadius: bottomRadius,
          borderBottomRightRadius: bottomRadius,
          overflow: 'hidden',
        }}
      >
        {children}
      </motion.div>
    </div>
  )
}
