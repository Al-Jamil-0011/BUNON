
import { BrandIcon } from '../brand/BrandIcon'
import { ProductGridSkeleton } from './Skeleton'

/** Shown briefly while a code-split page loads. */
export function PageLoader() {
  return (
    <div role="status" aria-label="Loading" className="container" style={{ paddingBlock: 'var(--space-9)', display: 'grid', gap: 'var(--space-8)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 80 }}>
        <BrandIcon variant="forest" height={58} animate decorative className="page-loader-mark" />
      </div>
      <ProductGridSkeleton count={6} />
    </div>
  )
}
