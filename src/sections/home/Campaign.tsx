import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { site } from '../../data/site'
import { images } from '../../data/images'
import { Img } from '../../components/common/Img'
import { Button } from '../../components/common/Button'
import { Reveal } from '../../components/animations/Reveal'
import s from './Campaign.module.css'

/** Full-bleed campaign image with slow parallax and a scale-down on entry (spatial transition). */
export function Campaign() {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-8%', '8%'])
  const scale = useTransform(scrollYProgress, [0, 0.5], [1.15, 1])
  const inset = useTransform(scrollYProgress, [0, 0.3], ['inset(0% 3% 0% 3%)', 'inset(0% 0% 0% 0%)'])

  return (
    <motion.section ref={ref} className={s.section} style={reduce ? undefined : { clipPath: inset }} aria-labelledby="campaign-title">
      <motion.div className={s.media} style={reduce ? undefined : { y, scale }}>
        <Img image={images.campaign} sizes="100vw" fill />
      </motion.div>
      <div className={s.shade} aria-hidden />
      <span className={s.counter}>{site.campaign.kicker.toUpperCase()} — {site.tagline}</span>
      <div className={`container ${s.content}`}>
        <Reveal>
          <p className={`t-label ${s.kicker}`}>{site.campaign.kicker}</p>
          <h2 id="campaign-title" className={s.title}>{site.campaign.title}</h2>
        </Reveal>
        <Reveal className={s.row} delay={0.2}>
          <p className={`t-body-l ${s.body}`}>{site.campaign.body}</p>
          <Button to={site.campaign.cta.href} variant="secondary" arrow>{site.campaign.cta.label}</Button>
        </Reveal>
      </div>
    </motion.section>
  )
}
