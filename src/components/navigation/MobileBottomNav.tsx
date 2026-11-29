import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react'
import { Heart, Home, Search, Store, User } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { useStore } from '../../context/StoreContext'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { ease } from '../../theme/motion'
import { cx, formatNumber } from '../../utils/format'
import s from './MobileBottomNav.module.css'

const TEXT_INPUT_TYPES = new Set(['text', 'search', 'email', 'tel', 'url', 'password', 'number', ''])

function isTextControl(el: Element | null): boolean {
  if (!el) return false
  if (el instanceof HTMLTextAreaElement) return true
  if (el instanceof HTMLInputElement) return TEXT_INPUT_TYPES.has(el.type.toLowerCase())
  return el instanceof HTMLElement && el.isContentEditable
}

export function MobileBottomNav() {
  const { wishlist, hasOpenOverlay } = useStore()
  const { lang, m } = useLanguage()
  const { pathname } = useLocation()
  const isMobile = useMediaQuery('(max-width: 767px)')
  const reduce = useReducedMotion()
  const { scrollY } = useScroll()

  const [scrollHidden, setScrollHidden] = useState(false)
  const [keyboardOpen, setKeyboardOpen] = useState(false)
  const [prevPath, setPrevPath] = useState(pathname)

  if (prevPath !== pathname) {
    setPrevPath(pathname)
    setScrollHidden(false)
  }

  useMotionValueEvent(scrollY, 'change', (y) => {
    if (!isMobile) return
    const prev = scrollY.getPrevious() ?? 0
    if (y < 72) {
      if (scrollHidden) setScrollHidden(false)
      return
    }
    if (y > prev + 8 && y > 160) {
      if (!scrollHidden) setScrollHidden(true)
    } else if (y < prev - 6) {
      if (scrollHidden) setScrollHidden(false)
    }
  })

  useEffect(() => {
    if (!isMobile) return

    const syncKeyboard = () => {
      const vv = window.visualViewport
      const viewportShrunk = vv ? window.innerHeight - vv.height > 140 : false
      const activeText = isTextControl(document.activeElement)
      setKeyboardOpen(viewportShrunk || activeText)
    }

    const onFocusIn = (e: FocusEvent) => {
      const vv = window.visualViewport
      const viewportShrunk = vv ? window.innerHeight - vv.height > 140 : false
      const targetText = isTextControl(e.target as Element | null) || isTextControl(document.activeElement)
      setKeyboardOpen(viewportShrunk || targetText)
    }
    const onFocusOut = () => window.setTimeout(syncKeyboard, 60)

    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('focusout', onFocusOut)
    window.visualViewport?.addEventListener('resize', syncKeyboard)
    return () => {
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('focusout', onFocusOut)
      window.visualViewport?.removeEventListener('resize', syncKeyboard)
    }
  }, [isMobile])

  const effectiveKeyboardOpen = isMobile && keyboardOpen
  const isCheckout = pathname.startsWith('/checkout')
  const visible = isMobile && !isCheckout && !hasOpenOverlay && !effectiveKeyboardOpen && !scrollHidden

  useEffect(() => {
    const root = document.documentElement
    if (!isMobile || isCheckout || effectiveKeyboardOpen) {
      root.dataset.bottomNav = 'none'
    } else if (!visible) {
      root.dataset.bottomNav = 'hidden'
    } else {
      delete root.dataset.bottomNav
    }
    return () => {
      delete root.dataset.bottomNav
    }
  }, [isMobile, isCheckout, effectiveKeyboardOpen, visible])

  if (!isMobile || isCheckout) return null

  const tabs = [
    { id: 'home', label: m.bottomNav.home, to: '/', icon: Home, active: pathname === '/' },
    {
      id: 'shop',
      label: m.bottomNav.shop,
      to: '/shop',
      icon: Store,
      active: pathname.startsWith('/shop') || pathname.startsWith('/collections') || pathname.startsWith('/product/'),
    },
    { id: 'search', label: m.bottomNav.search, to: '/search', icon: Search, active: pathname === '/search' },
    { id: 'wishlist', label: m.bottomNav.wishlist, to: '/wishlist', icon: Heart, active: pathname === '/wishlist', badge: wishlist.length },
    { id: 'account', label: m.bottomNav.account, to: '/account', icon: User, active: pathname === '/account' },
  ]

  return (
    <motion.nav
      aria-label={m.header.mobileNavLabel}
      data-ui-chrome="true"
      className={s.bar}
      initial={false}
      animate={{ y: visible ? 0 : '105%' }}
      transition={{ duration: reduce ? 0.01 : 0.26, ease: ease.silk }}
      aria-hidden={!visible}
    >
      <ul className={s.list}>
        {tabs.map((tab) => {
          const Icon = tab.icon
          return (
            <li key={tab.id} className={s.item}>
              <Link
                to={tab.to}
                className={cx(s.tab, tab.active && s.active)}
                aria-current={tab.active ? 'page' : undefined}
                tabIndex={visible ? 0 : -1}
                onClick={(e) => {
                  if (pathname === tab.to) {
                    e.preventDefault()
                    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
                  }
                }}
              >
                {tab.active ? (
                  <motion.span
                    layoutId={reduce ? undefined : 'mobile-tab-indicator'}
                    className={s.indicator}
                    transition={{ duration: 0.28, ease: ease.silk }}
                    aria-hidden
                  />
                ) : null}
                <span className={s.iconWrap}>
                  <Icon aria-hidden strokeWidth={tab.active ? 1.8 : 1.45} />
                  {tab.badge ? (
                    <span className={s.badge} aria-label={m.header.savedCount(tab.badge)}>
                      {tab.badge > 99 ? (lang === 'bn' ? '৯৯+' : '99+') : formatNumber(tab.badge, lang)}
                    </span>
                  ) : null}
                </span>
                <span className={s.label}>{tab.label}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </motion.nav>
  )
}
