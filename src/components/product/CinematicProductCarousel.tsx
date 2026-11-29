import { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import type { Product } from '../../types'
import { ProductCard } from './ProductCard'
import { cx } from '../../utils/format'
import s from './CinematicProductCarousel.module.css'

const SPEED_PX_PER_SEC = 34 // calm, cinematic left-to-right pace

/**
 * Curved panoramic filmstrip carousel for New Arrivals.
 * Glides seamlessly left-to-right via GPU transform while preserving every ProductCard animation
 * and pausing on hover, focus, drag, reduced-motion, or manual pause.
 */
export function CinematicProductCarousel({ products, label }: { products: Product[]; label: string }) {
  const { m } = useLanguage()
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const firstSetRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)

  const offsetRef = useRef(0)
  const setWidthRef = useRef(0)
  const initializedRef = useRef(false)
  const draggingRef = useRef(false)
  const dragStartXRef = useRef(0)
  const dragStartYRef = useRef(0)
  const dragStartOffsetRef = useRef(0)
  const dragMovedRef = useRef(false)
  const stepAnimRef = useRef<{ from: number; to: number; start: number; duration: number } | null>(null)

  const [manualPaused, setManualPaused] = useState(false)
  const [draggingUi, setDraggingUi] = useState(false)
  const reduce = useReducedMotion()

  const applyTransform = useCallback(() => {
    const track = trackRef.current
    const w = setWidthRef.current
    if (!track || w <= 0) return

    // Wrap offset cleanly within [-w, 0) so both forward (L->R) and backward drag are seamless.
    let x = offsetRef.current
    while (x >= 0) x -= w
    while (x < -w) x += w
    offsetRef.current = x
    track.style.transform = `translate3d(${x}px, 0, 0)`

    if (progressRef.current) {
      const progress = (x + w) / w // 0 -> 1 as strip moves left-to-right
      progressRef.current.style.transform = `scaleX(${Math.max(0.08, Math.min(1, progress))})`
    }
  }, [])

  const measure = useCallback(() => {
    const firstSet = firstSetRef.current
    if (!firstSet) return
    const width = firstSet.getBoundingClientRect().width
    if (width <= 0) return
    setWidthRef.current = width
    if (!initializedRef.current) {
      initializedRef.current = true
      offsetRef.current = -width * 0.5
    }
    applyTransform()
  }, [applyTransform])

  useEffect(() => {
    measure()
    const ro = new ResizeObserver(measure)
    if (firstSetRef.current) ro.observe(firstSetRef.current)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [measure])

  useEffect(() => {
    let rafId = 0
    let lastTime = performance.now()

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000)
      lastTime = now

      const w = setWidthRef.current
      if (w > 0) {
        if (stepAnimRef.current) {
          const anim = stepAnimRef.current
          const t = Math.min(1, (now - anim.start) / anim.duration)
          // Silk ease cubic-bezier approximation
          const eased = 1 - Math.pow(1 - t, 3)
          offsetRef.current = anim.from + (anim.to - anim.from) * eased
          applyTransform()
          if (t >= 1) stepAnimRef.current = null
        } else {
          const paused =
            reduce ||
            manualPaused ||
            draggingRef.current ||
            document.hidden
          if (!paused) {
            // Positive delta moves content smoothly from left to right.
            offsetRef.current += SPEED_PX_PER_SEC * dt
            applyTransform()
          }
        }
      }

      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [applyTransform, manualPaused, reduce])

  const nudge = (dir: 1 | -1) => {
    const firstCard = firstSetRef.current?.firstElementChild as HTMLElement | null
    const step = firstCard ? firstCard.getBoundingClientRect().width + 20 : 320
    const from = offsetRef.current
    stepAnimRef.current = {
      from,
      to: from + dir * step,
      start: performance.now(),
      duration: reduce ? 10 : 480,
    }
  }

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    stepAnimRef.current = null
    dragStartXRef.current = e.clientX
    dragStartYRef.current = e.clientY
    dragStartOffsetRef.current = offsetRef.current
    dragMovedRef.current = false
    draggingRef.current = false
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartXRef.current === 0 && dragStartYRef.current === 0 && !draggingRef.current) return
    const dx = e.clientX - dragStartXRef.current
    const dy = e.clientY - dragStartYRef.current
    if (!draggingRef.current) {
      if (Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(dy)) {
        draggingRef.current = true
        dragMovedRef.current = true
        setDraggingUi(true)
        e.currentTarget.setPointerCapture?.(e.pointerId)
      } else {
        return
      }
    }
    offsetRef.current = dragStartOffsetRef.current + dx
    applyTransform()
  }

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (draggingRef.current) {
      e.currentTarget.releasePointerCapture?.(e.pointerId)
    }
    draggingRef.current = false
    dragStartXRef.current = 0
    dragStartYRef.current = 0
    setDraggingUi(false)
    if (dragMovedRef.current) {
      window.setTimeout(() => { dragMovedRef.current = false }, 80)
    }
  }

  const onClickCapture = (e: React.MouseEvent) => {
    if (dragMovedRef.current) {
      e.preventDefault()
      e.stopPropagation()
    }
  }

  const renderItems = (isDuplicate: boolean) => (
    <div
      ref={isDuplicate ? undefined : firstSetRef}
      className={s.set}
      aria-hidden={isDuplicate || undefined}
      inert={isDuplicate ? true : undefined}
    >
      {products.map((p, i) => (
        <div key={`${isDuplicate ? 'dup' : 'main'}-${p.id}`} className={s.slide}>
          <ProductCard
            product={p}
            priority={!isDuplicate && i < 3}
            sizes="(min-width: 1280px) 22vw, (min-width: 768px) 32vw, 64vw"
          />
        </div>
      ))}
    </div>
  )

  return (
    <div className={s.wrap}>
      <div
        ref={viewportRef}
        className={s.stage}
        data-surface="brand"
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') nudge(-1)
          if (e.key === 'ArrowLeft') nudge(1)
        }}
      >
        {/* Top concave ivory lens arc with delicate brass accent */}
        <svg className={cx(s.curve, s.curveTop)} viewBox="0 0 1440 68" preserveAspectRatio="none" aria-hidden>
          <path d="M0,0 L1440,0 L1440,8 Q720,66 0,8 Z" fill="var(--color-ivory)" />
          <path d="M0,8 Q720,66 1440,8" fill="none" stroke="var(--color-brass)" strokeWidth="1.2" opacity="0.65" />
        </svg>

        <div
          ref={trackRef}
          className={cx(s.track, draggingUi && s.dragging)}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClickCapture={onClickCapture}
        >
          {renderItems(false)}
          {renderItems(true)}
        </div>

        {/* Subtle side edge depth */}
        <div className={s.edgeLeft} aria-hidden />
        <div className={s.edgeRight} aria-hidden />

        {/* Bottom concave ivory lens arc with delicate brass accent */}
        <svg className={cx(s.curve, s.curveBottom)} viewBox="0 0 1440 68" preserveAspectRatio="none" aria-hidden>
          <path d="M0,68 L1440,68 L1440,60 Q720,2 0,60 Z" fill="var(--color-ivory)" />
          <path d="M0,60 Q720,2 1440,60" fill="none" stroke="var(--color-brass)" strokeWidth="1.2" opacity="0.65" />
        </svg>
      </div>

      <div className={cx('container', s.controls)}>
        <div className={s.progress} aria-hidden>
          <div ref={progressRef} className={s.bar} />
        </div>
        <div className={s.btnGroup}>
          <button
            type="button"
            className={s.arrow}
            onClick={() => setManualPaused((p) => !p)}
            aria-pressed={manualPaused}
            aria-label={manualPaused ? m.home.carouselResume : m.home.carouselPause}
          >
            {manualPaused ? <Play size={16} aria-hidden /> : <Pause size={16} aria-hidden />}
          </button>
          <button type="button" className={s.arrow} onClick={() => nudge(1)} aria-label={m.home.carouselLeft}>
            <ArrowLeft aria-hidden />
          </button>
          <button type="button" className={s.arrow} onClick={() => nudge(-1)} aria-label={m.home.carouselRight}>
            <ArrowRight aria-hidden />
          </button>
        </div>
      </div>
    </div>
  )
}
