import { motion, useReducedMotion } from 'motion/react'
import { cx } from '../../utils/format'
import { ease } from '../../theme/motion'
import s from './Wordmark.module.css'

/**
 * Temporary BUNON identity: a woven-thread monogram (two warp + two weft threads
 * passing over and under each other) beside a widely-tracked Manrope wordmark.
 */
export function WovenMark({ className, animate = false }: { className?: string; animate?: boolean }) {
  const reduce = useReducedMotion()
  const draw = animate && !reduce
  // Each thread is split where it passes *under* another — the gaps create the weave.
  // Rotated 45° it reads as a textile lattice rather than a grid.
  const paths = [
    'M4 10.5 H8', 'M12 10.5 H24',          // weft 1 — under warp 1, over warp 2
    'M4 17.5 H15', 'M19 17.5 H24',         // weft 2 — over warp 1, under warp 2
    'M10 4 V15', 'M10 19 V24',             // warp 1 — over weft 1, under weft 2
    'M17 4 V8.5', 'M17 12.5 V24',          // warp 2 — under weft 1, over weft 2
  ]
  return (
    <svg className={cx(s.symbol, className)} viewBox="0 0 28 28" aria-hidden focusable="false">
      <g transform="rotate(45 14 14)">
      {paths.map((d, i) => (
        <motion.path
          key={d}
          d={d}
          initial={draw ? { pathLength: 0, opacity: 0 } : false}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.15 + i * 0.08, ease: ease.silk }}
        />
      ))}
      </g>
    </svg>
  )
}

type Props = { size?: 'sm' | 'md' | 'lg'; compact?: boolean; animate?: boolean; className?: string }

export function Wordmark({ size = 'md', compact = false, animate = false, className }: Props) {
  const reduce = useReducedMotion()
  const sizeCls = size === 'sm' ? s.sizeSm : size === 'lg' ? s.sizeLg : s.sizeMd
  return (
    <span className={cx(s.mark, sizeCls, compact && s.compact, className)}>
      <WovenMark animate={animate} />
      <motion.span
        className={s.word}
        initial={animate && !reduce ? { opacity: 0, letterSpacing: '0.6em' } : false}
        animate={{ opacity: 1, letterSpacing: '0.34em' }}
        transition={{ duration: 1.2, delay: 0.25, ease: ease.silk }}
      >
        BUNON
      </motion.span>
    </span>
  )
}
