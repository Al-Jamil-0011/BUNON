import { Button } from '../components/common/Button'
import { WovenMark } from '../components/brand/Wordmark'
import { usePageTitle } from '../hooks/usePageTitle'

export function NotFoundPage() {
  usePageTitle('Page not found')
  return (
    <section className="container" style={{ minHeight: '64vh', display: 'grid', placeItems: 'center', textAlign: 'center', paddingBlock: 'var(--section-y)' }}>
      <div style={{ display: 'grid', justifyItems: 'center', gap: 'var(--space-5)', maxWidth: '34rem' }}>
        <WovenMark animate />
        <p className="t-label t-subtle">404</p>
        <h1 className="t-display-m">A loose thread.</h1>
        <p className="t-muted">We couldn’t find that page. It may have moved, or the link may be incomplete.</p>
        <Button to="/" arrow>Return home</Button>
      </div>
    </section>
  )
}
export default NotFoundPage
