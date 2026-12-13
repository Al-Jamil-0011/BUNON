import { Link } from 'react-router'
import { policies } from '../data/content'
import { useLanguage } from '../context/LanguageContext'
import { bnPolicies } from '../i18n/catalog'
import { PageHeader } from '../components/common/PageHeader'
import { Reveal } from '../components/animations/Reveal'
import { usePageTitle } from '../hooks/usePageTitle'
import s from './PolicyPage.module.css'

const paths: Record<string, string> = { shipping: '/shipping', returns: '/returns', privacy: '/privacy', terms: '/terms' }

export default function PolicyPage({ policy }: { policy: keyof typeof policies }) {
  const { lang, m } = useLanguage()
  const activeMap = lang === 'bn' ? bnPolicies : policies
  const p = activeMap[policy]
  usePageTitle(p.title)
  return (
    <>
      <PageHeader crumbs={[{ label: m.policies.help, href: '/faq' }, { label: p.title }]} kicker={m.policies.kicker} title={p.title} intro={p.intro} />
      <div className={`container ${s.layout}`}>
        <nav className={s.toc} aria-label={m.policies.onThisPage}>
          <span className="t-label t-subtle">{m.policies.onThisPage}</span>
          {p.sections.map((sec, si) => <a key={si} href={`#sec-${si}`}>{sec.heading}</a>)}
        </nav>
        <div className={s.body}>
          {m.policies.draftNotice ? <p className={s.notice}>{m.policies.draftNotice}</p> : null}
          {p.sections.map((sec, si) => (
            <Reveal key={si} className={s.section}>
              <section id={`sec-${si}`}>
                <h2>{sec.heading}</h2>
                {sec.body.map((b) => <p key={b}>{b}</p>)}
              </section>
            </Reveal>
          ))}
          <div className={s.other}>
            {Object.entries(activeMap).filter(([k]) => k !== policy).map(([k, v]) => <Link key={k} to={paths[k]} className="link-underline">{v.title}</Link>)}
            <Link to="/faq" className="link-underline">{m.policies.faq}</Link>
            <Link to="/contact" className="link-underline">{m.policies.contact}</Link>
          </div>
        </div>
      </div>
    </>
  )
}
