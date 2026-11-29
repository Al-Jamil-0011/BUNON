import { WifiOff } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { usePWA } from '../../hooks/usePWA'
import { BrandIcon } from '../brand/BrandIcon'
import { Button } from '../common/Button'

/** Branded route fallback when a page fails to load (e.g. uncached lazy chunk offline). */
export function RouteErrorFallback() {
  const { m } = useLanguage()
  const { isOnline } = usePWA()
  return (
    <section
      className="container"
      style={{
        minHeight: '64dvh',
        display: 'grid',
        placeItems: 'center',
        textAlign: 'center',
        paddingBlock: 'var(--section-y)',
      }}
    >
      <div style={{ display: 'grid', justifyItems: 'center', gap: 'var(--space-5)', maxWidth: '30rem' }}>
        {isOnline ? <BrandIcon variant="forest" height={58} animate decorative /> : <WifiOff size={28} strokeWidth={1.4} color="var(--color-forest)" aria-hidden />}
        <p className="t-label t-subtle">{isOnline ? m.pwa.connIssueTag : m.pwa.offlineTag}</p>
        <h1 className="t-display-m">{isOnline ? m.pwa.connHeading : m.pwa.offlineHeading}</h1>
        <p className="t-muted">
          {isOnline ? m.pwa.connBody : m.pwa.offlineBody}
        </p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Button onClick={() => window.location.reload()}>{m.pwa.tryAgain}</Button>
          <Button to="/" variant="secondary">{m.pwa.returnHome}</Button>
        </div>
      </div>
    </section>
  )
}
