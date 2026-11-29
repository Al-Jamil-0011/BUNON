import { motion, useReducedMotion } from 'motion/react'
import { ease } from '../../theme/motion'

/**
 * Brand motif: fine threads that weave over and under each other.
 * Drawn once when scrolled into view, then drift almost imperceptibly.
 */
type Props = { className?: string; tone?: 'ink' | 'brass' | 'ivory'; density?: number; drift?: boolean }

const toneColor = { ink: 'var(--color-ink)', brass: 'var(--color-brass)', ivory: 'var(--color-ivory)' }

export function ThreadLines({ className, tone = 'brass', density = 5, drift = true }: Props) {
  const reduce = useReducedMotion()
  const lines = Array.from({ length: density }, (_, i) => {
    const y = 20 + i * (160 / Math.max(1, density - 1))
    const amp = 26 + (i % 2) * 14
    const phase = i % 2 === 0 ? 1 : -1
    return `M-20 ${y} C 180 ${y - amp * phase}, 320 ${y + amp * phase}, 500 ${y} S 820 ${y - amp * phase}, 1020 ${y}`
  })
  return (
    <svg className={className} viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden focusable="false">
      {lines.map((d, i) => (
        <motion.path
          key={i}
          d={d}
          fill="none"
          stroke={toneColor[tone]}
          strokeWidth={i === Math.floor(density / 2) ? 1.1 : 0.6}
          strokeOpacity={i === Math.floor(density / 2) ? 0.9 : 0.45}
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, margin: '-10%' }}
          animate={drift && !reduce ? { y: [0, i % 2 ? 4 : -4, 0] } : undefined}
          transition={{
            pathLength: { duration: 2.2, delay: i * 0.12, ease: ease.inOut },
            y: { duration: 9 + i, repeat: Infinity, ease: 'easeInOut' },
          }}
        />
      ))}
    </svg>
  )
}
