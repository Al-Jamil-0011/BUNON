import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate } from 'react-router'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { X } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { useStore } from '../../context/StoreContext'
import { getLocalizedPromotionCopy, usePromotions } from '../../hooks/usePromotions'
import { useEscape } from '../../hooks/useEscape'
import { useLockBodyScroll } from '../../hooks/useLockBodyScroll'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { useOverlayPresence } from '../../hooks/useOverlayPresence'
import { ease } from '../../theme/motion'
import { BottomSheet } from './BottomSheet'
import { Button } from './Button'
import { DisplayText } from './DisplayText'
import { IconButton } from './IconButton'
import { Img } from './Img'
import { CodeChip, CountdownDisplay } from './PromoPrimitives'
import { popup as livePopup } from '../../data/live'
import s from './WelcomeOfferPopup.module.css'

/* ---- Dashboard-controlled popup (Offers → Popup): delay, frequency, pages, rotation ---- */
const LAST_KEY = 'bunon.popup.last_v2'
const FIRST_KEY = 'bunon.popup.first_v2'
const SESSION2_KEY = 'bunon.popup.session_v2'
const IDX_KEY = 'bunon.popup.idx_v2'
const store = {
  get: (k: string, session = false) => { try { return (session ? sessionStorage : localStorage).getItem(k) } catch { return null } },
  set: (k: string, v: string, session = false) => { try { (session ? sessionStorage : localStorage).setItem(k, v) } catch { /* ignore */ } },
}
const useLivePopup = () => livePopup.live && livePopup.on && livePopup.items.length > 0

/** ms until the live popup may open again (Infinity = not on this visit). */
function liveWait(): number {
  const P = livePopup
  if (P.freq === 'first') return store.get(FIRST_KEY) ? Infinity : 0
  if (P.freq === 'session') return store.get(SESSION2_KEY, true) ? Infinity : 0
  const last = Number(store.get(LAST_KEY) || 0)
  const gap = P.freq === 'day' ? 24 * 3600e3 : Math.max(1, P.interval) * 60e3
  return Math.max(0, last + gap - Date.now())
}
function markLiveSeen() {
  store.set(LAST_KEY, String(Date.now()))
  store.set(FIRST_KEY, '1')
  store.set(SESSION2_KEY, '1', true)
  if (livePopup.rotate) store.set(IDX_KEY, String((Number(store.get(IDX_KEY) || 0) + 1) % Math.max(1, livePopup.items.length)))
}
const pageAllowed = (path: string) =>
  livePopup.pages === 'all' || (livePopup.pages === 'home' ? path === '/' : path.startsWith('/shop') || path.startsWith('/collections'))

const POPUP_DELAY_MS = 10000
const POPUP_SCROLL_RATIO = 0.3
const SEEN_KEY = 'bunon.welcome_offer.seen_v1'
const SESSION_KEY = 'bunon.welcome_offer.session_v1'
const COOLDOWN_MS = 3 * 24 * 60 * 60 * 1000

function isWithinCooldown(): boolean {
  try {
    if (window.sessionStorage.getItem(SESSION_KEY)) return true
    const raw = window.localStorage.getItem(SEEN_KEY)
    if (!raw) return false
    const ts = Number(raw)
    return Number.isFinite(ts) && Date.now() - ts < COOLDOWN_MS
  } catch {
    return false
  }
}

function markSessionSeen() {
  try {
    window.sessionStorage.setItem(SESSION_KEY, '1')
  } catch {
    /* ignore */
  }
}

function markSeen() {
  markSessionSeen()
  try {
    window.localStorage.setItem(SEEN_KEY, String(Date.now()))
  } catch {
    /* ignore */
  }
}

/**
 * Timed & exit-intent first-order offer popup (once per session, 3-day cooldown after close/copy).
 * Desktop: centered split editorial modal. Mobile: swipeable bottom sheet above navigation.
 */
export function WelcomeOfferPopup() {
  const { lang, m } = useLanguage()
  const { popup } = usePromotions()
  const { hasOpenOverlay, applyCoupon, notify } = useStore()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const isMobile = useMediaQuery('(max-width: 767px)')
  const reduce = useReducedMotion()

  const [open, setOpen] = useState(false)
  const [contactInput, setContactInput] = useState('')
  const [savedContact, setSavedContact] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const returnFocusRef = useRef<HTMLElement | null>(null)
  const overlayRef = useRef(hasOpenOverlay)
  overlayRef.current = hasOpenOverlay

  const isLive = useLivePopup()
  const [closedAt, setClosedAt] = useState(0)
  const isSuppressedRoute = pathname.startsWith('/checkout') || pathname.startsWith('/cart') || (isLive && (!pageAllowed(pathname) || (isMobile && !livePopup.mobile)))

  // Live mode: open after the dashboard delay (and, for "interval", again N minutes after closing).
  useEffect(() => {
    if (!isLive || isSuppressedRoute || open) return
    const wait = liveWait()
    if (!Number.isFinite(wait) || wait > 6 * 3600e3) return
    const delay = Math.max(wait, closedAt ? 0 : livePopup.delay * 1000)
    const t = window.setTimeout(function tryOpen() {
      if (overlayRef.current) { window.setTimeout(tryOpen, 3000); return }
      store.set(SESSION2_KEY, '1', true)
      setOpen(true)
    }, delay)
    return () => window.clearTimeout(t)
  }, [isLive, isSuppressedRoute, open, closedAt])

  useEffect(() => {
    if (isLive || !popup || isSuppressedRoute || isWithinCooldown()) return

    let triggered = false
    const mountedAt = Date.now()
    const triggerOpen = () => {
      if (triggered || overlayRef.current || isWithinCooldown()) return
      triggered = true
      markSessionSeen()
      setOpen(true)
    }

    const timer = window.setTimeout(triggerOpen, POPUP_DELAY_MS)

    const onScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight
      if (scrollable <= 0) return
      // On mobile, do not interrupt while the hero is still in view during the first 10 seconds
      if (isMobile && Date.now() - mountedAt < POPUP_DELAY_MS && window.scrollY < window.innerHeight * 0.65) {
        return
      }
      if (window.scrollY / scrollable >= POPUP_SCROLL_RATIO) triggerOpen()
    }

    const onMouseLeave = (e: MouseEvent) => {
      if (!isMobile && e.clientY <= 4) triggerOpen()
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    if (!isMobile) document.documentElement.addEventListener('mouseleave', onMouseLeave)

    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('scroll', onScroll)
      document.documentElement.removeEventListener('mouseleave', onMouseLeave)
    }
  }, [popup, isSuppressedRoute, isMobile, isLive])

  const close = () => {
    if (isLive) { markLiveSeen(); setClosedAt(Date.now()) } else markSeen()
    setOpen(false)
  }

  useEscape(open && !isMobile, close)
  useLockBodyScroll(open && !isMobile)
  useOverlayPresence(open && !isMobile)

  useEffect(() => {
    if (isMobile) return
    if (open) {
      returnFocusRef.current = document.activeElement as HTMLElement
      window.setTimeout(() => panelRef.current?.focus(), 30)
    } else {
      returnFocusRef.current?.focus?.()
    }
  }, [open, isMobile])

  if ((!popup && !isLive) || isSuppressedRoute) return null

  // One normalised view for both the static welcome offer and dashboard popup items.
  const item = isLive ? livePopup.items[(livePopup.rotate ? Number(store.get(IDX_KEY) || 0) : 0) % livePopup.items.length] : null
  const L = <T,>(v: { en: T; bn: T }) => (lang === 'bn' ? v.bn : v.en)
  const staticCopy = popup ? getLocalizedPromotionCopy(popup, lang) : null
  const copy = item
    ? { title: L(item.title), subtitle: L(item.body), ctaLabel: L(item.cta) }
    : staticCopy!
  const code = item ? item.code : (popup?.code ?? 'BUNON10')
  const kicker = item ? L(item.kicker) || m.offers.welcomeKicker : m.offers.welcomeKicker
  const endsAt = item ? item.endsAt : popup?.endsAt
  const image = item ? item.image : popup?.image
  const ctaLink = item ? item.href : (popup?.ctaLink ?? '/shop')

  const handlePrimaryCta = () => {
    if (code) applyCoupon(code)
    close()
    navigate(ctaLink)
  }

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!contactInput.trim()) return
    setSavedContact(true)
    if (code) applyCoupon(code)
    notify(m.offers.emailCapturedNote)
  }

  const handleTabTrap = (e: React.KeyboardEvent) => {
    if (e.key !== 'Tab' || !panelRef.current) return
    const focusables = panelRef.current.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])',
    )
    if (!focusables.length) return
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  const innerContent = (
    <>
      <span className={`t-label ${s.kicker}`}>{kicker}</span>
      <h2 className={s.title}><DisplayText text={copy.title} /></h2>
      <p className={s.sub}>{copy.subtitle}</p>
      {code || endsAt ? (
        <div className={s.codeRow}>
          {code ? <CodeChip code={code} onCopied={() => notify(m.offers.copied)} /> : null}
          {endsAt ? <CountdownDisplay endsAt={endsAt} prefix={m.offers.endsIn} compact /> : null}
        </div>
      ) : null}
      <form className={s.form} onSubmit={handleContactSubmit} noValidate>
        <label htmlFor="welcome-offer-contact" className="sr-only">{m.offers.emailOrPhoneLabel}</label>
        <input
          id="welcome-offer-contact"
          type="text"
          className={s.input}
          placeholder={m.offers.emailOrPhonePlaceholder}
          value={contactInput}
          onChange={(e) => setContactInput(e.target.value)}
        />
        {savedContact ? <p className={s.note}>{m.offers.emailCapturedNote}</p> : null}
      </form>
      <div className={s.actions}>
        <Button block arrow onClick={handlePrimaryCta}>{copy.ctaLabel}</Button>
        <button type="button" className={s.skip} onClick={close}>{m.offers.noThanks}</button>
      </div>
    </>
  )

  if (isMobile) {
    return (
      <BottomSheet
        open={open}
        onClose={close}
        label={copy.title}
        hideHeader
      >
        <div className={s.mobileBody}>{innerContent}</div>
      </BottomSheet>
    )
  }

  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          className={s.scrim}
          initial={reduce ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: reduce ? 0.05 : 0.35, ease: ease.silk }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) close()
          }}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={copy.title}
            tabIndex={-1}
            className={s.dialog}
            onKeyDown={handleTabTrap}
            initial={reduce ? false : { opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: reduce ? 0.05 : 0.45, ease: ease.silk }}
          >
            <IconButton label={m.common.close} className={s.close} onClick={close}>
              <X aria-hidden />
            </IconButton>
            {image ? (
              <div className={s.media}>
                <Img image={image} fill sizes="360px" />
                <span className={s.mediaCaption}>BUNON · {m.site.tagline}</span>
              </div>
            ) : null}
            <div className={s.body}>{innerContent}</div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  )
}
