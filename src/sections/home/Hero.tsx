import { useRef } from 'react'
import { Link } from 'react-router'
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { site } from '../../data/site'
import { images } from '../../data/images'
import { getProductBySlug } from '../../data/products'
import { Button } from '../../components/common/Button'
import { Img } from '../../components/common/Img'
import { ThreadLines } from '../../components/animations/ThreadLines'
import { ease } from '../../theme/motion'
import { formatBDT } from '../../utils/format'
import s from './Hero.module.css'

const featuredLook = getProductBySlug('ivory-jacquard-panjabi')
const STRIPS = 7

/**
 * Full-bleed campaign hero.
 * Motion: a "loom" of forest warp-strips lifts away (staggered) to reveal the photograph,
 * which settles from a slow zoom; headline lines rise through masks; on scroll the image
 * drifts (parallax) while the copy lifts and fades; the photo follows the pointer slightly.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%'])
  const imgScale = useTransform(scrollYProgress, [0, 1], [1, 1.08])
  const copyY = useTransform(scrollYProgress, [0, 1], ['0%', '-30%'])
  const copyOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0])

  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const mx = useSpring(useTransform(px, [-0.5, 0.5], [14, -14]), { stiffness: 60, damping: 20 })
  const my = useSpring(useTransform(py, [-0.5, 0.5], [10, -10]), { stiffness: 60, damping: 20 })
  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    px.set((e.clientX - r.left) / r.width - 0.5)
    py.set((e.clientY - r.top) / r.height - 0.5)
  }

  const lines = site.hero.titleLines
  const base = reduce ? 0 : 1.05 // copy waits for the loom to open

  return (
    <section ref={ref} className={s.hero} aria-labelledby="hero-title" onPointerMove={onMove}>
      <motion.div className={s.media} style={reduce ? undefined : { y: imgY, scale: imgScale }}>
        <motion.div style={reduce ? undefined : { x: mx, y: my }}>
          <motion.div
            style={{ position: 'absolute', inset: 0 }}
            initial={reduce ? false : { scale: 1.22 }}
            animate={{ scale: 1 }}
            transition={{ duration: 2.8, ease: ease.silk, delay: 0.25 }}
          >
            <Img image={images.heroMain} priority fill sizes="100vw" />
          </motion.div>
        </motion.div>
      </motion.div>
      <div className={s.scrim} aria-hidden />
      <div className={s.topShade} aria-hidden />

      {!reduce ? (
        <div className={s.loom} aria-hidden>
          {Array.from({ length: STRIPS }, (_, i) => (
            <motion.span
              key={i}
              className={s.strip}
              initial={{ scaleY: 1 }}
              animate={{ scaleY: 0 }}
              transition={{ duration: 1.1, ease: ease.inOut, delay: 0.15 + Math.abs(i - Math.floor(STRIPS / 2)) * 0.09 }}
            />
          ))}
        </div>
      ) : null}

      <ThreadLines className={s.threads} tone="ivory" density={3} />

      <motion.div className={`container ${s.content}`} style={reduce ? undefined : { y: copyY, opacity: copyOpacity }}>
        <div>
          <motion.p className={`t-label ${s.kicker}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: base }}>
            <motion.span className={s.kickerRule} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1, delay: base + 0.1, ease: ease.inOut }} />
            {site.hero.kicker}
          </motion.p>
          <h1 id="hero-title" className={`t-display-xl ${s.title}`}>
            {lines.map((line, i) => (
              <span className={s.line} key={line}>
                <motion.span
                  className={s.lineInner}
                  initial={{ y: '110%', rotate: 2 }}
                  animate={{ y: 0, rotate: 0 }}
                  transition={{ duration: 1.3, delay: base + 0.1 + i * 0.11, ease: ease.silk }}
                >
                  {i === lines.length - 1 ? <em>{line}</em> : line}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p className={`t-body-l ${s.body}`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: base + 0.6, ease: ease.silk }}>
            {site.hero.body}
          </motion.p>
          <motion.div className={s.ctas} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: base + 0.75, ease: ease.silk }}>
            <Button to={site.hero.primaryCta.href} variant="light" arrow>{site.hero.primaryCta.label}</Button>
            <Button to={site.hero.secondaryCta.href} variant="outlineLight">{site.hero.secondaryCta.label}</Button>
          </motion.div>
        </div>

        {featuredLook ? (
          <motion.div className={s.aside} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 1.1, delay: base + 0.95, ease: ease.silk }}>
            <Link to={`/product/${featuredLook.slug}`} className={s.look}>
              <span className={s.lookNum}>01</span>
              <span><span className={s.lookName}>Shop the look</span><span className={s.lookPrice}>{featuredLook.name} · {formatBDT(featuredLook.price)}</span></span>
              <ArrowUpRight aria-hidden strokeWidth={1.5} />
            </Link>
          </motion.div>
        ) : null}
      </motion.div>

      <span className={`t-label ${s.vertical}`}>{site.tagline}</span>
      <div className={s.scrollCue} aria-hidden><span className={s.cueLine} /><span className="t-label">Scroll</span></div>
    </section>
  )
}
