import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { MessageCircle } from 'lucide-react'
import { site } from '../../data/site'
import { useLanguage } from '../../context/LanguageContext'
import { useStore } from '../../context/StoreContext'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { useMobileKeyboardOpen } from '../../hooks/useMobileKeyboardOpen'
import { BottomSheet } from './BottomSheet'
import { ease } from '../../theme/motion'
import { cx } from '../../utils/format'
import s from './FloatingChatDock.module.css'

const TOOLTIP_SESSION_KEY = 'bunon.chat_tooltip_seen'

function buildWhatsAppUrl(number: string, text: string): string | null {
  const digits = number.replace(/[^\d]/g, '')
  if (!digits) return null
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`
}

function buildMessengerUrl(handleOrUrl: string): string | null {
  const trimmed = handleOrUrl.trim()
  if (!trimmed) return null
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `https://m.me/${trimmed.replace(/^@/, '')}`
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none">
      <path
        fill="currentColor"
        d="M12.04 2a9.9 9.9 0 0 0-8.49 15.02L2.4 21.6l4.72-1.12A9.9 9.9 0 1 0 12.04 2Zm0 18.08a8.18 8.18 0 0 1-4.18-1.15l-.3-.18-2.8.66.68-2.73-.19-.31a8.2 8.2 0 1 1 6.79 3.71Zm4.5-6.12c-.25-.12-1.46-.72-1.68-.8-.22-.08-.39-.12-.55.12-.17.25-.64.8-.79.96-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.24-.74-.66-1.24-1.47-1.39-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.66.31-.22.25-.86.84-.86 2.05s.88 2.38 1 2.54c.13.17 1.74 2.65 4.21 3.72.59.25 1.05.41 1.4.52.59.19 1.13.16 1.55.1.48-.07 1.46-.6 1.66-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.17-.47-.29Z"
      />
    </svg>
  )
}

function MessengerIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none">
      <path
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2.5C6.48 2.5 2 6.66 2 11.8c0 2.91 1.44 5.51 3.71 7.21V22l3.39-1.86c.92.25 1.9.39 2.9.39 5.52 0 10-4.16 10-9.3 0-5.14-4.48-9.3-10-9.3Zm1 12.5-2.55-2.71-4.96 2.71 5.46-5.8 2.61 2.71 4.9-2.71L13 15Z"
      />
    </svg>
  )
}

type ChannelItemProps = {
  href: string | null
  label: string
  className: string
  onUnconfigured: () => void
  children: ReactNode
}

function ChatChannelButton({ href, label, className, onUnconfigured, children }: ChannelItemProps) {
  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label}
        title={label}
        className={cx(s.btn, className)}
      >
        {children}
      </a>
    )
  }

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cx(s.btn, className)}
      onClick={onUnconfigured}
    >
      {children}
    </button>
  )
}

/** Fixed bottom-right quick chat widget. Collapses into a single 48px button + sheet on mobile. */
export function FloatingChatDock() {
  const { m } = useLanguage()
  const { notify, hasOpenOverlay } = useStore()
  const isMobile = useMediaQuery('(max-width: 767px)')
  const keyboardOpen = useMobileKeyboardOpen(isMobile)
  const reduce = useReducedMotion()
  const [sheetOpen, setSheetOpen] = useState(false)
  const [showTooltip, setShowTooltip] = useState(() => {
    if (typeof window === 'undefined') return false
    try {
      return !sessionStorage.getItem(TOOLTIP_SESSION_KEY)
    } catch {
      return false
    }
  })

  useEffect(() => {
    if (isMobile || !showTooltip) return
    try {
      sessionStorage.setItem(TOOLTIP_SESSION_KEY, '1')
    } catch {
      // ignore storage errors
    }
    const timer = window.setTimeout(() => setShowTooltip(false), 4000)
    return () => window.clearTimeout(timer)
  }, [isMobile, showTooltip])

  if (keyboardOpen || hasOpenOverlay || typeof document === 'undefined') return null

  const whatsappUrl = buildWhatsAppUrl(site.contact.chat.whatsappNumber, site.contact.chat.whatsappPrefill)
  const messengerUrl = buildMessengerUrl(site.contact.chat.messengerUsername)

  const handleOpenWhatsApp = () => {
    setSheetOpen(false)
    if (whatsappUrl) {
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer')
    } else {
      notify(m.chat.whatsappComingSoon)
    }
  }

  const handleOpenMessenger = () => {
    setSheetOpen(false)
    if (messengerUrl) {
      window.open(messengerUrl, '_blank', 'noopener,noreferrer')
    } else {
      notify(m.chat.messengerComingSoon)
    }
  }

  const content = (
    <>
      <motion.aside
        className={s.dock}
        aria-label={m.chat.regionLabel}
        data-floating-chat="true"
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0.01 : 0.45, ease: ease.silk, delay: reduce ? 0 : 0.25 }}
      >
        {!isMobile ? (
          <AnimatePresence>
            {showTooltip ? (
              <motion.div
                className={s.tooltipWrap}
                initial={reduce ? { opacity: 1 } : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.25, ease: ease.silk }}
              >
                <span className={s.tooltip}>{m.chat.needHelp}</span>
              </motion.div>
            ) : null}
          </AnimatePresence>
        ) : null}

        {isMobile ? (
          <div className={s.buttons}>
            <button
              type="button"
              className={cx(s.btn, s.mobileToggle)}
              aria-label={m.chat.needHelp}
              aria-haspopup="dialog"
              aria-expanded={sheetOpen}
              onClick={() => setSheetOpen(true)}
            >
              <MessageCircle aria-hidden />
            </button>
          </div>
        ) : (
          <div className={s.buttons}>
            <ChatChannelButton
              href={whatsappUrl}
              label={m.chat.whatsappLabel}
              className={s.whatsapp}
              onUnconfigured={() => notify(m.chat.whatsappComingSoon)}
            >
              <WhatsAppIcon />
            </ChatChannelButton>
            <ChatChannelButton
              href={messengerUrl}
              label={m.chat.messengerLabel}
              className={s.messenger}
              onUnconfigured={() => notify(m.chat.messengerComingSoon)}
            >
              <MessengerIcon />
            </ChatChannelButton>
          </div>
        )}
      </motion.aside>

      {isMobile ? (
        <BottomSheet
          open={sheetOpen}
          onClose={() => setSheetOpen(false)}
          label={m.chat.regionLabel}
          title={m.chat.needHelp}
          compact
        >
          <div className={s.sheetList}>
            <button type="button" className={s.sheetItem} onClick={handleOpenWhatsApp}>
              <span className={cx(s.sheetIcon, s.whatsapp)}><WhatsAppIcon /></span>
              <span className={s.sheetText}>{m.chat.whatsappLabel}</span>
            </button>
            <button type="button" className={s.sheetItem} onClick={handleOpenMessenger}>
              <span className={cx(s.sheetIcon, s.messenger)}><MessengerIcon /></span>
              <span className={s.sheetText}>{m.chat.messengerLabel}</span>
            </button>
          </div>
        </BottomSheet>
      ) : null}
    </>
  )

  return createPortal(content, document.body)
}
