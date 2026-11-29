import { useState, type CSSProperties } from 'react'
import type { ImageAsset } from '../../types'
import { cx } from '../../utils/format'
import s from './Img.module.css'

type Props = {
  image: ImageAsset
  /** CSS aspect-ratio, e.g. "3 / 4". Omit when the parent sizes the frame. */
  ratio?: string
  sizes?: string
  priority?: boolean
  className?: string
  imgClassName?: string
  style?: CSSProperties
  alt?: string
  /** Fill the parent box (parent defines the size). */
  fill?: boolean
}

/** Responsive image with consistent framing, skeleton shimmer, lazy loading and an on-brand offline/error fallback. */
export function Img({ image, ratio, sizes = '100vw', priority = false, className, imgClassName, style, alt, fill = false }: Props) {
  const [state, setState] = useState<'loading' | 'loaded' | 'error'>('loading')
  return (
    <div
      className={cx(s.frame, state === 'loaded' && s.loaded, state === 'error' && s.error, fill && s.fill, className)}
      style={{ aspectRatio: ratio, ...style }}
    >
      <img
        className={cx(s.img, imgClassName)}
        src={image.src}
        srcSet={image.srcSet}
        alt={alt ?? image.alt}
        sizes={sizes}
        crossOrigin={image.src.startsWith('https://images.pexels.com/') ? 'anonymous' : undefined}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        // @ts-expect-error fetchpriority is valid HTML but not yet in React's types for all versions
        fetchpriority={priority ? 'high' : 'auto'}
        style={{ objectPosition: image.position }}
        width={image.width}
        height={image.height}
        onLoad={() => setState('loaded')}
        onError={() => setState('error')}
        ref={(el) => { if (el?.complete && el.naturalWidth > 0 && state === 'loading') setState('loaded') }}
      />
      {state === 'error' ? (
        <div className={s.fallback} aria-hidden>
          <svg width="26" height="26" viewBox="0 0 28 28">
            <g transform="rotate(45 14 14)" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
              <path d="M4 10.5 H8" /><path d="M12 10.5 H24" />
              <path d="M4 17.5 H15" /><path d="M19 17.5 H24" />
              <path d="M10 4 V15" /><path d="M10 19 V24" />
              <path d="M17 4 V8.5" /><path d="M17 12.5 V24" />
            </g>
          </svg>
        </div>
      ) : null}
    </div>
  )
}
