import type { ReactNode } from 'react'
import { cx } from '../../utils/format'
import { Reveal } from '../animations/Reveal'
import s from './SectionHeader.module.css'

type Props = {
  kicker?: string
  title: ReactNode
  intro?: ReactNode
  action?: ReactNode
  align?: 'start' | 'center'
  size?: 'm' | 'l'
  onBrand?: boolean
  id?: string
  className?: string
}

export function SectionHeader({ kicker, title, intro, action, align = 'start', size = 'm', onBrand, id, className }: Props) {
  return (
    <div className={cx(s.header, align === 'center' && s.center, onBrand && s.onBrand, className)}>
      <Reveal className={s.text}>
        {kicker ? <span className={cx('t-label', s.kicker)}>{kicker}</span> : null}
        <h2 id={id} className={cx(size === 'l' ? 't-display-l' : 't-display-m', s.title)}>{title}</h2>
        {intro ? <p className={cx('t-body-l', s.intro)}>{intro}</p> : null}
      </Reveal>
      {action ? <Reveal className={s.action} delay={0.15}>{action}</Reveal> : null}
    </div>
  )
}
