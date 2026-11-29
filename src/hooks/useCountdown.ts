import { useEffect, useState } from 'react'

export type CountdownParts = {
  expired: boolean
  days: number
  hours: number
  minutes: number
  seconds: number
}

function splitMs(diffMs: number): CountdownParts {
  if (!Number.isFinite(diffMs) || diffMs <= 0) {
    return { expired: true, days: 0, hours: 0, minutes: 0, seconds: 0 }
  }
  const totalSec = Math.floor(diffMs / 1000)
  const days = Math.floor(totalSec / 86400)
  const hours = Math.floor((totalSec % 86400) / 3600)
  const minutes = Math.floor((totalSec % 3600) / 60)
  const seconds = totalSec % 60
  return { expired: false, days, hours, minutes, seconds }
}

/** Ticks remaining duration toward an ISO target date without triggering unnecessary renders after expiry. */
export function useCountdown(endsAt?: string, intervalMs = 60_000): CountdownParts {
  const targetMs = endsAt ? Date.parse(endsAt) : NaN
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!Number.isFinite(targetMs) || targetMs <= Date.now()) return
    const id = window.setInterval(() => {
      const current = Date.now()
      setNow(current)
      if (current >= targetMs) window.clearInterval(id)
    }, intervalMs)
    return () => window.clearInterval(id)
  }, [targetMs, intervalMs])

  return splitMs(targetMs - now)
}
