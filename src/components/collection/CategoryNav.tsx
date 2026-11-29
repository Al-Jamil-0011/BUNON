import { NavLink } from 'react-router'
import { useLanguage } from '../../context/LanguageContext'
import { localizeCategory, localizeCollection } from '../../i18n/catalog'
import { cx } from '../../utils/format'
import s from './CategoryNav.module.css'

export function CategoryNav() {
  const { lang, m } = useLanguage()
  const links = [
    { label: m.shop.allLabel, to: '/shop', end: true },
    { label: localizeCategory('Panjabi', lang), to: '/shop/panjabi' },
    { label: m.search.newArrivals, to: '/collections/new-arrivals' },
    { label: localizeCollection({ slug: 'festive', name: 'The Festive Edit', kicker: '', description: '' }, lang).name, to: '/collections/festive' },
    { label: localizeCollection({ slug: 'everyday', name: 'Everyday Cotton', kicker: '', description: '' }, lang).name, to: '/collections/everyday' },
    { label: lang === 'bn' ? 'সিগনেচার' : 'Signature', to: '/collections/signature' },
  ]

  return (
    <nav className={`container`} aria-label={m.product.category}>
      <div className={s.nav}>
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => cx(s.link, isActive && s.active)}>{l.label}</NavLink>
        ))}
        {m.shop.upcomingCategories.map((u) => <span key={u} className={cx(s.link, s.soon)} title={m.shop.comingSoonTitle} aria-disabled="true">{u} · {m.shop.soonSuffix}</span>)}
      </div>
    </nav>
  )
}
