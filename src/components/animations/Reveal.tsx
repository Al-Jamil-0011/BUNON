import type { ReactNode } from 'react'
import { motion, type Variants } from 'motion/react'
import { duration, ease, revealViewport, stagger as staggerT } from '../../theme/motion'

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: duration.reveal, ease: ease.silk } },
}

type Props = { children: ReactNode; className?: string; delay?: number; as?: 'div' | 'section' | 'li' | 'p' | 'h2' | 'span'; y?: number }

/** Subtle fade-and-rise on scroll into view. Respects reduced motion via <MotionConfig reducedMotion="user">. */
export function Reveal({ children, className, delay = 0, as = 'div', y = 28 }: Props) {
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={revealViewport}
      transition={{ duration: duration.reveal, ease: ease.silk, delay }}
    >
      {children}
    </Tag>
  )
}

/** Parent that staggers its <RevealItem> children. */
export function RevealGroup({ children, className, gap = staggerT.base, as = 'div' }: { children: ReactNode; className?: string; gap?: number; as?: 'div' | 'ul' }) {
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={revealViewport}
      variants={{ hidden: {}, show: { transition: { staggerChildren: gap } } }}
    >
      {children}
    </Tag>
  )
}

export function RevealItem({ children, className, as = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'li' }) {
  const Tag = motion[as]
  return <Tag className={className} variants={fadeUp}>{children}</Tag>
}

/** Image reveal: a stone curtain lifts while the photo settles from a gentle scale. */
export function ImageReveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      style={{ overflow: 'hidden' }}
      initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
      whileInView={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      viewport={revealViewport}
      transition={{ duration: 1.3, ease: ease.inOut, delay }}
    >
      <motion.div
        style={{ height: '100%', position: 'relative' }}
        initial={{ scale: 1.14 }}
        whileInView={{ scale: 1 }}
        viewport={revealViewport}
        transition={{ duration: 1.8, ease: ease.silk, delay }}
      >
        {children}
      </motion.div>
    </motion.div>
  )
}
