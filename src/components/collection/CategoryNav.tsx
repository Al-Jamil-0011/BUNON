import { NavLink } from 'react-router'
import { useLanguage } from '../../context/LanguageContext'
import { localizeCategory, localizeCollection } from '../../i18n/catalog'
import { cx } from '../../utils/format'
import { categories } from '../../data/live'
import { collections } from '../../data/collections'
import s from './CategoryNav.module.css'

export function CategoryNav() {
  const { lang, m } = useLanguage()
  const liveCats = categories.dynamic ? categories.live.map((c) => ({ label: lang === 'bn' ? c.bn || c.en : c.en, to: `/shop/${c.id}` })) : [{ label: localizeCategory('Panjabi', lang), to: '/shop/panjabi' }]
  const cols = collections.map((c) => ({ label: localizeCollection(c, lang).name, to: `/collections/${c.slug}` }))
  const links: Array<{ label: string; to: string; end?: boolean }> = categories.dynamic ? [
    { label: m.shop.allLabel, to: '/shop', end: true },
    ...liveCats,
    { label: m.search.newArrivals, to: '/collections/new-arrivals' },
    ...cols,
  ] : [
    { label: m.shop.allLabel, to: '/shop', end: true },
    ...liveCats,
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
