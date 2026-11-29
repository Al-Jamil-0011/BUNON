import { useLanguage } from '../context/LanguageContext'
import { Button } from '../components/common/Button'
import { BrandIcon } from '../components/brand/BrandIcon'
import { usePageTitle } from '../hooks/usePageTitle'

export function NotFoundPage() {
  const { m } = useLanguage()
  usePageTitle(m.notFound.pageTitle)
  return (
    <section className="container" style={{ minHeight: '64dvh', display: 'grid', placeItems: 'center', textAlign: 'center', paddingBlock: 'var(--section-y)' }}>
      <div style={{ display: 'grid', justifyItems: 'center', gap: 'var(--space-5)', maxWidth: '34rem' }}>
        <BrandIcon variant="forest" height={62} animate decorative />
        <p className="t-label t-subtle">404</p>
        <h1 className="t-display-m">{m.notFound.title}</h1>
        <p className="t-muted">{m.notFound.body}</p>
        <Button to="/" arrow>{m.notFound.cta}</Button>
      </div>
    </section>
  )
}
export default NotFoundPage
