import { Minus, Plus } from 'lucide-react'
import { cx } from '../../utils/format'
import s from './QuantityStepper.module.css'

type Props = { value: number; onChange: (n: number) => void; min?: number; max?: number; size?: 'sm' | 'md'; label?: string }

export function QuantityStepper({ value, onChange, min = 1, max = 10, size = 'md', label = 'Quantity' }: Props) {
  return (
    <div className={cx(s.stepper, size === 'sm' && s.sm)} role="group" aria-label={label}>
      <button type="button" className={s.btn} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Decrease quantity"><Minus aria-hidden /></button>
      <span className={s.value} aria-live="polite">{value}</span>
      <button type="button" className={s.btn} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase quantity"><Plus aria-hidden /></button>
    </div>
  )
}
