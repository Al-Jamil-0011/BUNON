import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { useLanguage } from '../../context/LanguageContext'
import { cx } from '../../utils/format'
import s from './Field.module.css'

type Base = { label: string; error?: string; hint?: string; required?: boolean; optional?: boolean; className?: string }

function Shell({ label, error, hint, required, optional, className, id, children }: Base & { id: string; children: ReactNode }) {
  const { m } = useLanguage()
  return (
    <div className={cx(s.field, error && s.invalid, className)}>
      <label htmlFor={id} className={s.label}>
        {label}
        {required ? <span className={s.req} aria-hidden>*</span> : null}
        {optional ? <span className={s.optional}>{m.common.optional}</span> : null}
      </label>
      {children}
      {error ? <span id={`${id}-err`} className={s.error} role="alert">{error}</span> : hint ? <span id={`${id}-hint`} className={s.hint}>{hint}</span> : null}
    </div>
  )
}

const describedBy = (id: string, error?: string, hint?: string) => (error ? `${id}-err` : hint ? `${id}-hint` : undefined)

export function TextField({ label, error, hint, required, optional, className, ...rest }: Base & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  return (
    <Shell {...{ label, error, hint, required, optional, className, id }}>
      <input id={id} className={s.control} aria-invalid={!!error} aria-required={required} aria-describedby={describedBy(id, error, hint)} {...rest} />
    </Shell>
  )
}

export function TextArea({ label, error, hint, required, optional, className, ...rest }: Base & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId()
  return (
    <Shell {...{ label, error, hint, required, optional, className, id }}>
      <textarea id={id} className={s.control} aria-invalid={!!error} aria-required={required} aria-describedby={describedBy(id, error, hint)} {...rest} />
    </Shell>
  )
}

export function SelectField({ label, error, hint, required, optional, className, children, ...rest }: Base & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId()
  return (
    <Shell {...{ label, error, hint, required, optional, className, id }}>
      <select id={id} className={s.control} aria-invalid={!!error} aria-required={required} aria-describedby={describedBy(id, error, hint)} {...rest}>{children}</select>
    </Shell>
  )
}

export function Check({ label, count, ...rest }: { label: ReactNode; count?: number } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={s.check}>
      <input type="checkbox" {...rest} />
      <span>{label}</span>
      {count !== undefined ? <span className={s.checkCount}>{count}</span> : null}
    </label>
  )
}

export { s as fieldStyles }
