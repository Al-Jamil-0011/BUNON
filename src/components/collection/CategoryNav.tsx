import { NavLink } from 'react-router'
import { cx } from '../../utils/format'
import s from './CategoryNav.module.css'

const links = [
  { label: 'All', to: '/shop', end: true },
  { label: 'Panjabi', to: '/shop/panjabi' },
  { label: 'New Arrivals', to: '/collections/new-arrivals' },
  { label: 'The Festive Edit', to: '/collections/festive' },
  { label: 'Everyday Cotton', to: '/collections/everyday' },
  { label: 'Signature', to: '/collections/signature' },
]
// Future categories — shown so the structure is ready for multi-category expansion.
const upcoming = ['Shirts', 'Polos', 'T-Shirts', 'Accessories']

export function CategoryNav() {
  return (
    <nav className={`container`} aria-label="Categories">
      <div className={s.nav}>
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => cx(s.link, isActive && s.active)}>{l.label}</NavLink>
        ))}
        {upcoming.map((u) => <span key={u} className={cx(s.link, s.soon)} title="Coming soon" aria-disabled="true">{u} · soon</span>)}
      </div>
    </nav>
  )
}
