import { WifiOff } from 'lucide-react'
import { usePWA } from '../../hooks/usePWA'
import { WovenMark } from '../brand/Wordmark'
import { Button } from '../common/Button'

/** Branded route fallback when a page fails to load (e.g. uncached lazy chunk offline). */
export function RouteErrorFallback() {
  const { isOnline } = usePWA()
  return (
    <section
      className="container"
      style={{
        minHeight: '64vh',
        display: 'grid',
        placeItems: 'center',
        textAlign: 'center',
        paddingBlock: 'var(--section-y)',
      }}
    >
      <div style={{ display: 'grid', justifyItems: 'center', gap: 'var(--space-5)', maxWidth: '30rem' }}>
        {isOnline ? <WovenMark animate /> : <WifiOff size={28} strokeWidth={1.4} color="var(--color-forest)" aria-hidden />}
        <p className="t-label t-subtle">{isOnline ? 'Connection issue' : 'Offline'}</p>
        <h1 className="t-display-m">{isOnline ? 'Unable to load this page.' : 'You are currently offline.'}</h1>
        <p className="t-muted">
          {isOnline
            ? 'Please refresh to try again.'
            : 'This view was not cached on your device yet. Your bag and wishlist remain saved locally.'}
        </p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Button onClick={() => window.location.reload()}>Try again</Button>
          <Button to="/" variant="secondary">Return home</Button>
        </div>
      </div>
    </section>
  )
}
