import { cx } from '../../utils/format'
import s from './Skeleton.module.css'

export function Skeleton({ className, ratio }: { className?: string; ratio?: string }) {
  return <div className={cx(s.box, className)} style={ratio ? { aspectRatio: ratio } : undefined} aria-hidden />
}

export function ProductCardSkeleton() {
  return (
    <div className={s.card} aria-hidden>
      <Skeleton ratio="3 / 4" />
      <div className={s.meta}>
        <Skeleton className={s.lineShort} />
        <Skeleton className={s.lineTitle} />
        <Skeleton className={s.linePrice} />
      </div>
    </div>
  )
}

export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className={s.grid} aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  )
}
