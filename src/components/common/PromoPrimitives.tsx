import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { useCountdown } from '../../hooks/useCountdown'
import { storeSettings } from '../../data/promotions'
import { cx, formatBDT, formatNumber } from '../../utils/format'
import s from './PromoPrimitives.module.css'

/** Stable-width tabular countdown timer preventing layout shift while ticking. */
export function CountdownDisplay({
  endsAt,
  prefix,
  compact = false,
  className,
}: {
  endsAt?: string
  prefix?: string
  compact?: boolean
  className?: string
}) {
  const { lang } = useLanguage()
  const { expired, days, hours, minutes, seconds } = useCountdown(endsAt, compact ? 60_000 : 1_000)

  if (!endsAt || expired) return null

  const pad = (n: number) => {
    const str = String(n).padStart(2, '0')
    return lang === 'bn'
      ? str.replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)])
      : str
  }

  const labels = lang === 'bn'
    ? { d: 'দিন', h: 'ঘ', m: 'মি', s: 'সে' }
    : { d: 'd', h: 'h', m: 'm', s: 's' }

  const parts = compact
    ? [
        ...(days > 0 ? [{ v: pad(days), k: labels.d }] : []),
        { v: pad(hours), k: labels.h },
        ...(days === 0 ? [{ v: pad(minutes), k: labels.m }] : []),
      ]
    : [
        { v: pad(days), k: labels.d },
        { v: pad(hours), k: labels.h },
        { v: pad(minutes), k: labels.m },
        { v: pad(seconds), k: labels.s },
      ]

  return (
    <span className={cx(s.countdown, className)} aria-live="off">
      {prefix ? <span className={s.countdownPrefix}>{prefix}</span> : null}
      <span className={s.countdownUnits}>
        {parts.map((part, idx) => (
          <span key={part.k} className={s.unit}>
            {idx > 0 ? <span className={s.sep} aria-hidden>·</span> : null}
            <span className={s.unitNum}>{part.v}</span>
            <span className={s.unitSuffix}>{part.k}</span>
          </span>
        ))}
      </span>
    </span>
  )
}

/** Tactile hairline coupon code pill with clipboard copy + inline feedback. */
export function CodeChip({
  code,
  className,
  onCopied,
}: {
  code: string
  className?: string
  onCopied?: (code: string) => void
}) {
  const { m } = useLanguage()
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(code)
    } catch {
      /* ignore clipboard refusal in sandboxed/headless environments */
    }
    setCopied(true)
    onCopied?.(code)
    window.setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button
      type="button"
      className={cx(s.codeChip, className)}
      onClick={handleCopy}
      aria-label={`${copied ? m.offers.copied : m.offers.copyCode}: ${code}`}
    >
      <span className={s.codeValue}>{code}</span>
      <span className={s.codeAction}>
        {copied ? (
          <>
            <Check aria-hidden /> {m.offers.copied}
          </>
        ) : (
          <>
            <Copy aria-hidden /> {m.offers.copy}
          </>
        )}
      </span>
    </button>
  )
}

/** Free-delivery progress meter in Soft Stone & Antique Brass. */
export function FreeDeliveryMeter({
  subtotal,
  className,
}: {
  subtotal: number
  className?: string
}) {
  const { lang, m } = useLanguage()
  const threshold = storeSettings.freeDeliveryThreshold
  const remaining = Math.max(0, threshold - subtotal)
  const ratio = Math.min(1, Math.max(0, subtotal / threshold))
  const unlocked = remaining === 0 && subtotal > 0

  return (
    <div className={cx(s.meterWrap, className)}>
      <p className={cx(s.meterText, unlocked && s.meterDone)}>
        <span>
          {unlocked
            ? m.offers.freeDeliveryUnlocked
            : m.offers.freeDeliveryRemain(formatBDT(remaining, lang))}
        </span>
        {!unlocked ? (
          <span>{formatNumber(Math.round(ratio * 100), lang)}%</span>
        ) : null}
      </p>
      <div className={s.meterTrack} role="progressbar" aria-valuenow={Math.round(ratio * 100)} aria-valuemin={0} aria-valuemax={100}>
        <div
          className={cx(s.meterFill, unlocked && s.meterFillComplete)}
          style={{ transform: `scaleX(${ratio})` }}
        />
      </div>
    </div>
  )
}
