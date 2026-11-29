import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import type { ImageAsset } from '../../types'
import { Img } from '../common/Img'
import { cx, formatNumber } from '../../utils/format'
import s from './ProductGallery.module.css'

/** Desktop: thumbnails + main image with crossfade and pointer-follow zoom. Mobile: swipeable scroll-snap track. */
export function ProductGallery({ images, name }: { images: ImageAsset[]; name: string }) {
  const { lang, m } = useLanguage()
  const [index, setIndex] = useState(0)
  const [zoom, setZoom] = useState(false)
  const [origin, setOrigin] = useState('50% 50%')
  const track = useRef<HTMLDivElement>(null)
  const go = (n: number) => { setZoom(false); setIndex((n + images.length) % images.length) }

  return (
    <div className={s.gallery}>
      <div className={s.thumbs} role="tablist" aria-label={m.product.productImages}>
        {images.map((img, i) => (
          <button key={img.src + i} type="button" role="tab" aria-selected={i === index} aria-label={m.product.showImageN(i + 1)} className={cx(s.thumb, i === index && s.thumbOn)} onClick={() => go(i)}>
            <Img image={img} fill sizes="80px" alt="" />
          </button>
        ))}
      </div>

      <div
        className={cx(s.main, zoom && s.zoomed)}
        onClick={() => setZoom((z) => !z)}
        onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`) }}
        onMouseLeave={() => setZoom(false)}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') go(index + 1); if (e.key === 'ArrowLeft') go(index - 1) }}
        role="group"
        aria-roledescription="carousel"
        aria-label={`${name} — ${m.product.productImages}`}
      >
        <AnimatePresence initial={false}>
          <motion.div key={index} className={s.slide} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
            <div className={s.zoomLayer} style={{ transform: zoom ? 'scale(1.9)' : 'scale(1)', transformOrigin: origin }}>
              <Img image={images[index]} fill priority sizes="(min-width: 1024px) 50vw, 100vw" />
            </div>
          </motion.div>
        </AnimatePresence>
        {images.length > 1 ? (
          <>
            <button type="button" className={`${s.nav} ${s.prev}`} onClick={(e) => { e.stopPropagation(); go(index - 1) }} aria-label={m.product.prevImage}><ChevronLeft aria-hidden /></button>
            <button type="button" className={`${s.nav} ${s.next}`} onClick={(e) => { e.stopPropagation(); go(index + 1) }} aria-label={m.product.nextImage}><ChevronRight aria-hidden /></button>
          </>
        ) : null}
        <span className={s.counter} aria-live="polite">{formatNumber(index + 1, lang)} / {formatNumber(images.length, lang)}</span>
      </div>

      <div ref={track} className={s.mobileTrack} onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} aria-label={`${name} — ${m.product.productImages}`}>
        {images.map((img, i) => <div key={img.src + i} className={s.mobileSlide}><Img image={img} fill priority={i === 0} sizes="100vw" /></div>)}
      </div>
      <div className={s.dots}>
        {images.map((_, i) => (
          <button key={i} type="button" className={cx(s.dot, i === index && s.dotOn)} aria-label={m.product.imageN(i + 1)} onClick={() => track.current?.scrollTo({ left: i * track.current.clientWidth, behavior: 'smooth' })} />
        ))}
      </div>
    </div>
  )
}
