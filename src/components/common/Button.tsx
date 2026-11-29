import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { cx } from '../../utils/format'
import s from './Button.module.css'

export type ButtonVariant = 'primary' | 'secondary' | 'light' | 'outlineLight' | 'dark'

type CommonProps = {
  variant?: ButtonVariant
  size?: 'md' | 'sm'
  block?: boolean
  arrow?: boolean
  loading?: boolean
  className?: string
  children: ReactNode
}

type ButtonProps = CommonProps & ButtonHTMLAttributes<HTMLButtonElement> & { to?: undefined }
type LinkProps = CommonProps & { to: string; onClick?: () => void; 'aria-label'?: string }

function classes({ variant = 'primary', size = 'md', block, className }: CommonProps) {
  return cx(s.btn, s[variant], size === 'sm' && s.sm, block && s.block, className)
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps | LinkProps>(function Button(props, ref) {
  const { variant, size, block, arrow, loading, className, children, ...rest } = props
  const cls = classes({ variant, size, block, className, children })
  const inner = (
    <>
      {loading ? <span className={s.spinner} aria-hidden /> : null}
      <span>{children}</span>
      {arrow && !loading ? <ArrowRight aria-hidden strokeWidth={1.5} /> : null}
    </>
  )
  if ('to' in rest && rest.to) {
    const { to, ...linkRest } = rest as LinkProps
    return <Link to={to} className={cls} {...linkRest}>{inner}</Link>
  }
  return (
    <button ref={ref} className={cls} aria-busy={loading || undefined} {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}>
      {inner}
    </button>
  )
})
