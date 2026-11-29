import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { useLanguage } from '../../context/LanguageContext'
import { Reveal } from '../animations/Reveal'
import { cx } from '../../utils/format'
import s from './PageHeader.module.css'

export type Crumb = { label: string; href?: string }

export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  const { m } = useLanguage()
  return (
    <nav aria-label={m.common.breadcrumb}>
      <ol className={cx(s.crumbs, className)}>
        {items.map((c, i) => (
          <li key={c.label + i}>
            {c.href && i < items.length - 1 ? <Link to={c.href}>{c.label}</Link> : <span aria-current={i === items.length - 1 ? 'page' : undefined}>{c.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}

type Props = { crumbs?: Crumb[]; kicker?: string; title: ReactNode; intro?: ReactNode; aside?: ReactNode; align?: 'start' | 'center' }

export function PageHeader({ crumbs, kicker, title, intro, aside, align = 'start' }: Props) {
  const { m } = useLanguage()
  return (
    <header className={cx('container', s.header, align === 'center' && s.center)}>
      {crumbs ? <Breadcrumbs items={[{ label: m.common.home, href: '/' }, ...crumbs]} /> : null}
      <div className={s.row}>
        <Reveal>
          {kicker ? <span className={`t-label ${s.kicker}`}>{kicker}</span> : null}
          <h1 className="t-display-l">{title}</h1>
          {intro ? <p className={`t-body-l ${s.intro}`}>{intro}</p> : null}
        </Reveal>
        {aside}
      </div>
    </header>
  )
}
