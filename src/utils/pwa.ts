const PWA_STORAGE_KEY = 'bunon.pwa.v1'
const SESSION_KEY = 'bunon.pwa.session.v1'
const HAPTIC_STORAGE_KEY = 'bunon.haptics.v1'
const DISMISS_MS = 14 * 24 * 60 * 60 * 1000

export type PWAStorageState = {
  visits: number
  viewedProducts: string[]
  dismissedUntil: number
  iosPromptSeen: boolean
}

const defaultState: PWAStorageState = {
  visits: 0,
  viewedProducts: [],
  dismissedUntil: 0,
  iosPromptSeen: false,
}

export function readPWAState(): PWAStorageState {
  try {
    const raw = window.localStorage.getItem(PWA_STORAGE_KEY)
    if (!raw) return defaultState
    const parsed = JSON.parse(raw) as Partial<PWAStorageState>
    return {
      visits: typeof parsed.visits === 'number' ? parsed.visits : 0,
      viewedProducts: Array.isArray(parsed.viewedProducts) ? parsed.viewedProducts.filter((x): x is string => typeof x === 'string') : [],
      dismissedUntil: typeof parsed.dismissedUntil === 'number' ? parsed.dismissedUntil : 0,
      iosPromptSeen: Boolean(parsed.iosPromptSeen),
    }
  } catch {
    return defaultState
  }
}

export function writePWAState(next: PWAStorageState): void {
  try {
    window.localStorage.setItem(PWA_STORAGE_KEY, JSON.stringify(next))
  } catch {
    /* ignore storage errors */
  }
}

export function markSessionVisit(): PWAStorageState {
  const current = readPWAState()
  try {
    if (!window.sessionStorage.getItem(SESSION_KEY)) {
      window.sessionStorage.setItem(SESSION_KEY, '1')
      const updated = { ...current, visits: current.visits + 1 }
      writePWAState(updated)
      return updated
    }
  } catch {
    /* ignore sessionStorage errors */
  }
  return current
}

export function getFourteenDaysFromNow(): number {
  return Date.now() + DISMISS_MS
}

export function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false
  const nav = window.navigator as Navigator & { standalone?: boolean }
  return window.matchMedia('(display-mode: standalone)').matches || nav.standalone === true
}

export function detectIOS(): boolean {
  if (typeof window === 'undefined') return false
  const ua = window.navigator.userAgent
  return /iP(hone|ad|od)/.test(ua) || (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1)
}

export function detectIOSSafari(): boolean {
  if (!detectIOS()) return false
  const ua = window.navigator.userAgent
  return /Safari/.test(ua) && !/(CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo)/.test(ua)
}

export function isHapticsEnabled(): boolean {
  try {
    const raw = window.localStorage.getItem(HAPTIC_STORAGE_KEY)
    return raw === null ? true : raw === '1'
  } catch {
    return true
  }
}

export function setHapticsPreference(enabled: boolean): void {
  try {
    window.localStorage.setItem(HAPTIC_STORAGE_KEY, enabled ? '1' : '0')
  } catch {
    /* ignore storage errors */
  }
}

export function triggerHaptic(durationMs = 12): void {
  if (typeof window === 'undefined') return
  if (!isHapticsEnabled()) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  if (typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(durationMs)
    } catch {
      /* ignore unsupported devices */
    }
  }
}
