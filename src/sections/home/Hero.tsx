import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { getProductBySlug } from '../../data/products'
import { localizeProduct } from '../../i18n/catalog'
import { Button } from '../../components/common/Button'
import { ThreadLines } from '../../components/animations/ThreadLines'
import { ease } from '../../theme/motion'
import { formatBDT } from '../../utils/format'
import s from './Hero.module.css'

const featuredLook = getProductBySlug('ivory-jacquard-panjabi')
const STRIPS = 7
const TARGET_VOLUME = 0.6

/**
 * Full-bleed campaign hero using the original 10s heritage courtyard film at full resolution.
 * Attempts sound-on playback by default (with graceful muted fallback + first-interaction unlock
 * where browsers block unmuted autoplay) and automatically mutes & pauses when scrolled past.
 */
export function Hero() {
  const { lang, m } = useLanguage()
  const ref = useRef<HTMLElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const fadeTimer = useRef<number | null>(null)
  const inViewRef = useRef(true)
  const reduce = useReducedMotion()

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', '14%'])
  const copyY = useTransform(scrollYProgress, [0, 1], ['0%', '-30%'])
  const copyOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0])

  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const mx = useSpring(useTransform(px, [-0.5, 0.5], [10, -10]), { stiffness: 60, damping: 20 })
  const my = useSpring(useTransform(py, [-0.5, 0.5], [8, -8]), { stiffness: 60, damping: 20 })
  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    px.set((e.clientX - r.left) / r.width - 0.5)
    py.set((e.clientY - r.top) / r.height - 0.5)
  }

  useEffect(() => {
    const el = ref.current
    const v = videoRef.current
    if (!el || !v) return

    const clearFade = () => {
      if (fadeTimer.current !== null) {
        window.clearInterval(fadeTimer.current)
        fadeTimer.current = null
      }
    }

    const rampVolume = (from: number, to: number, durationMs: number, onDone?: () => void) => {
      clearFade()
      const start = Date.now()
      v.volume = from
      fadeTimer.current = window.setInterval(() => {
        const t = Math.min(1, (Date.now() - start) / durationMs)
        v.volume = from + (to - from) * t
        if (t >= 1) {
          clearFade()
          onDone?.()
        }
      }, 16)
    }

    if (reduce) {
      v.muted = true
      v.pause()
      return
    }

    let awaitingGesture = false

    const playWithSoundPreference = async () => {
      if (!inViewRef.current || document.hidden) return
      v.muted = false
      v.volume = TARGET_VOLUME
      try {
        await v.play()
        awaitingGesture = false
      } catch {
        // Browsers block unmuted autoplay before any user gesture: play visually muted and unlock on first gesture.
        awaitingGesture = true
        v.muted = true
        v.volume = 0
        void v.play().catch(() => { /* ignore */ })
      }
    }

    const unlockAudioOnGesture = () => {
      if (!awaitingGesture || !inViewRef.current || document.hidden || reduce) return
      v.muted = false
      void v.play()
        .then(() => {
          awaitingGesture = false
          rampVolume(0.08, TARGET_VOLUME, 320)
        })
        .catch(() => {
          v.muted = true
        })
    }

    const pauseHeroMedia = () => {
      clearFade()
      if (!v.muted && !v.paused) {
        rampVolume(v.volume, 0, 220, () => {
          v.muted = true
          v.pause()
        })
      } else {
        v.muted = true
        v.pause()
      }
    }

    void playWithSoundPreference()

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        const visible = Boolean(entry && entry.isIntersecting && entry.intersectionRatio >= 0.2)
        if (visible === inViewRef.current) return
        inViewRef.current = visible
        if (visible && !document.hidden) {
          void playWithSoundPreference()
        } else {
          pauseHeroMedia()
        }
      },
      { threshold: [0, 0.2, 0.5] },
    )
    observer.observe(el)

    const onVisibility = () => {
      if (document.hidden) pauseHeroMedia()
      else if (inViewRef.current) void playWithSoundPreference()
    }

    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('pointerdown', unlockAudioOnGesture, { capture: true, passive: true })
    window.addEventListener('touchend', unlockAudioOnGesture, { capture: true, passive: true })
    window.addEventListener('click', unlockAudioOnGesture, { capture: true, passive: true })
    window.addEventListener('keydown', unlockAudioOnGesture, { capture: true, passive: true })

    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pointerdown', unlockAudioOnGesture, true)
      window.removeEventListener('touchend', unlockAudioOnGesture, true)
      window.removeEventListener('click', unlockAudioOnGesture, true)
      window.removeEventListener('keydown', unlockAudioOnGesture, true)
      clearFade()
      v.muted = true
      v.pause()
    }
  }, [reduce])

  const lines = m.hero.titleLines
  const lookMeta = featuredLook ? localizeProduct(featuredLook, lang) : null
  const base = reduce ? 0 : 1.05 // copy waits for the loom to open

  return (
    <section ref={ref} className={s.hero} aria-labelledby="hero-title" onPointerMove={onMove}>
      <motion.div className={s.media} style={reduce ? undefined : { y: imgY }}>
        <motion.div style={reduce ? undefined : { x: mx, y: my }}>
          <video
            ref={videoRef}
            className={s.video}
            src="/media/hero-bunon.mp4"
            poster="/media/hero-poster.jpg"
            autoPlay={!reduce}
            loop
            playsInline
            preload="auto"
            aria-hidden="true"
          />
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
            {m.hero.kicker}
          </motion.p>
          <h1 id="hero-title" className={`t-display-xl ${s.title}`}>
            {lines.map((line, i) => (
              <span className={s.line} key={i}>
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
            {m.hero.body}
          </motion.p>
          <motion.div className={s.ctas} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: base + 0.75, ease: ease.silk }}>
            <Button to="/shop" variant="light" arrow>{m.hero.primaryCta}</Button>
            <Button to="/our-story" variant="outlineLight">{m.hero.secondaryCta}</Button>
          </motion.div>
        </div>

        {featuredLook && lookMeta ? (
          <motion.div className={s.aside} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 1.1, delay: base + 0.95, ease: ease.silk }}>
            <Link to={`/product/${featuredLook.slug}`} className={s.look}>
              <span className={s.lookNum}>{lang === 'bn' ? '০১' : '01'}</span>
              <span><span className={s.lookName}>{m.hero.shopLook}</span><span className={s.lookPrice}>{lookMeta.name} · {formatBDT(featuredLook.price, lang)}</span></span>
              <ArrowUpRight aria-hidden strokeWidth={1.5} />
            </Link>
          </motion.div>
        ) : null}
      </motion.div>

      <span className={`t-label ${s.vertical}`}>{m.site.tagline}</span>
      <div className={s.scrollCue} aria-hidden><span className={s.cueLine} /><span className="t-label">{m.hero.scroll}</span></div>
    </section>
  )
}
