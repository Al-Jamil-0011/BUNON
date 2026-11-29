import { Link } from 'react-router'
import { footerNav } from '../../data/navigation'
import { site } from '../../data/site'
import { useLanguage } from '../../context/LanguageContext'
import { getFooterNav } from '../../i18n/catalog'
import { BrandLogo } from '../brand/BrandLogo'
import { ThreadLines } from '../animations/ThreadLines'
import { Reveal } from '../animations/Reveal'
import s from './Footer.module.css'

export function Footer() {
  const { lang, m } = useLanguage()
  const navGroups = getFooterNav(lang, footerNav)

  return (
    <footer className={s.footer} data-surface="brand">
      <div className="container">
        <div className={s.top}>
          <div className={s.brand}>
            <Link to="/" className={s.brandLink} aria-label="BUNON — home">
              <BrandLogo variant="white" height={64} decorative />
            </Link>
            <p className={s.statement}>
              {m.footer.statementPrefix}
              <em>{m.footer.statementEm}</em>
              {m.footer.statementSuffix}
            </p>
            <address className={s.contact} style={{ fontStyle: 'normal' }}>
              <span>{m.site.address}</span>
              <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
              <span>{site.contact.phone}</span>
            </address>
          </div>
          {navGroups.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <p className={`t-label ${s.colTitle}`}>{group.title}</p>
              <ul className={s.links}>
                {group.links.map((l) => (
                  <li key={l.href + l.label}><Link className={s.link} to={l.href}>{l.label}</Link></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <Reveal className={s.giant} y={40}>
          <ThreadLines className={s.giantThreads} tone="brass" density={3} />
          <div className={s.giantLogoWrap}>
            <BrandLogo variant="white" className={s.giantLogo} width="min(520px, 78vw)" height="auto" alt="BUNON" />
          </div>
        </Reveal>

        <div className={s.bottom}>
          <span>{m.footer.copyright(new Date().getFullYear())}</span>
          <div className={s.social}>
            {m.site.social.map((so) => <a key={so.label} href={so.href} target="_blank" rel="noreferrer">{so.label}</a>)}
          </div>
        </div>
      </div>
    </footer>
  )
}
