import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import type { Product } from '../../types'
import { useLanguage } from '../../context/LanguageContext'
import { ProductCard } from './ProductCard'
import { RevealGroup, RevealItem } from '../animations/Reveal'
import s from './ProductRail.module.css'

/** Horizontal, scroll-snapping product carousel with arrow + keyboard controls and a progress rule. */
export function ProductRail({ products, label }: { products: Product[]; label: string }) {
  const { m } = useLanguage()
  const track = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)
  const [edges, setEdges] = useState({ start: true, end: false })

  const update = useCallback(() => {
    const el = track.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setProgress(max > 0 ? el.scrollLeft / max : 1)
    setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft >= max - 4 })
  }, [])

  useEffect(() => {
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [update])

  const page = (dir: 1 | -1) => {
    const el = track.current
    if (!el) return
    el.scrollBy({ left: dir * el.clientWidth * 0.75 })
  }

  const visibleFraction = track.current ? track.current.clientWidth / track.current.scrollWidth : 0.4

  return (
    <div className={s.wrap}>
      <RevealGroup>
        <div
          ref={track}
          className={s.track}
          onScroll={update}
          role="region"
          aria-label={label}
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'ArrowRight') page(1); if (e.key === 'ArrowLeft') page(-1) }}
        >
          {products.map((p, i) => (
            <RevealItem key={p.id} className={s.item}>
              <ProductCard product={p} sizes="(min-width: 1024px) 24vw, (min-width: 768px) 38vw, 66vw" priority={i < 2} />
            </RevealItem>
          ))}
        </div>
      </RevealGroup>
      <div className={s.controls}>
        <div className={s.progress} aria-hidden>
          <motion.div className={s.bar} animate={{ scaleX: Math.max(visibleFraction, progress) }} transition={{ duration: 0.3 }} style={{ scaleX: visibleFraction }} />
        </div>
        <button type="button" className={s.arrow} onClick={() => page(-1)} disabled={edges.start} aria-label={m.home.carouselLeft}><ArrowLeft aria-hidden /></button>
        <button type="button" className={s.arrow} onClick={() => page(1)} disabled={edges.end} aria-label={m.home.carouselRight}><ArrowRight aria-hidden /></button>
      </div>
    </div>
  )
}
