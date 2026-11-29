
import { WovenMark } from '../brand/Wordmark'
import { ProductGridSkeleton } from './Skeleton'

/** Shown briefly while a code-split page loads. */
export function PageLoader() {
  return (
    <div role="status" aria-label="Loading" className="container" style={{ paddingBlock: 'var(--space-9)', display: 'grid', gap: 'var(--space-8)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 80, color: 'var(--color-forest)' }}>
        <WovenMark animate className="page-loader-mark" />
      </div>
      <ProductGridSkeleton count={6} />
    </div>
  )
}
