import { Link } from 'react-router'
import { policies } from '../data/content'
import { PageHeader } from '../components/common/PageHeader'
import { Reveal } from '../components/animations/Reveal'
import { usePageTitle } from '../hooks/usePageTitle'
import s from './PolicyPage.module.css'

const slugify = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-')
const paths: Record<string, string> = { shipping: '/shipping', returns: '/returns', privacy: '/privacy', terms: '/terms' }

export default function PolicyPage({ policy }: { policy: keyof typeof policies }) {
  const p = policies[policy]
  usePageTitle(p.title)
  return (
    <>
      <PageHeader crumbs={[{ label: 'Help', href: '/faq' }, { label: p.title }]} kicker="Customer care" title={p.title} intro={p.intro} />
      <div className={`container ${s.layout}`}>
        <nav className={s.toc} aria-label="On this page">
          <span className="t-label t-subtle">On this page</span>
          {p.sections.map((sec) => <a key={sec.heading} href={`#${slugify(sec.heading)}`}>{sec.heading}</a>)}
        </nav>
        <div className={s.body}>
          <p className={s.notice}>Draft content for the demo storefront — BUNON will review and finalise this page before launch.</p>
          {p.sections.map((sec) => (
            <Reveal key={sec.heading} className={s.section}>
              <section id={slugify(sec.heading)}>
                <h2>{sec.heading}</h2>
                {sec.body.map((b) => <p key={b}>{b}</p>)}
              </section>
            </Reveal>
          ))}
          <div className={s.other}>
            {Object.entries(policies).filter(([k]) => k !== policy).map(([k, v]) => <Link key={k} to={paths[k]} className="link-underline">{v.title}</Link>)}
            <Link to="/faq" className="link-underline">FAQ</Link>
            <Link to="/contact" className="link-underline">Contact</Link>
          </div>
        </div>
      </div>
    </>
  )
}
