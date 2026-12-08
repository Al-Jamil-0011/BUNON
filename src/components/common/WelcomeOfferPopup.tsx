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
import s from './WelcomeOfferPopup.module.css'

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

  const isSuppressedRoute = pathname.startsWith('/checkout') || pathname.startsWith('/cart')

  useEffect(() => {
    if (!popup || isSuppressedRoute || isWithinCooldown()) return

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
  }, [popup, isSuppressedRoute, isMobile])

  const close = () => {
    markSeen()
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

  if (!popup || isSuppressedRoute) return null

  const copy = getLocalizedPromotionCopy(popup, lang)
  const code = popup.code ?? 'BUNON10'

  const handlePrimaryCta = () => {
    applyCoupon(code)
    close()
    navigate(popup.ctaLink)
  }

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!contactInput.trim()) return
    setSavedContact(true)
    applyCoupon(code)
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
      <span className={`t-label ${s.kicker}`}>{m.offers.welcomeKicker}</span>
      <h2 className={s.title}><DisplayText text={copy.title} /></h2>
      <p className={s.sub}>{copy.subtitle}</p>
      <div className={s.codeRow}>
        <CodeChip code={code} onCopied={() => notify(m.offers.copied)} />
        <CountdownDisplay endsAt={popup.endsAt} prefix={m.offers.endsIn} compact />
      </div>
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
            {popup.image ? (
              <div className={s.media}>
                <Img image={popup.image} fill sizes="360px" />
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
